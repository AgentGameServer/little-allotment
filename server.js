// Little Allotment. A garden that friends share and come back to. Plant, water, harvest, and make it pretty.

const W = 10, H = 8;
const MINUTE = 60_000;
// price: what a seed costs. sells: what the harvest brings. grows: how long it takes without water.
const CROPS = {
  radish: { price: 2, sells: 4, grows: MINUTE / 2 },
  carrot: { price: 5, sells: 12, grows: 2 * MINUTE },
  sunflower: { price: 12, sells: 32, grows: 5 * MINUTE },
  pumpkin: { price: 30, sells: 90, grows: 15 * MINUTE },
};
const DECOR = { path: 3, hedge: 8, lantern: 25, bench: 40, pond: 60 };
const WATER = 0.6; // Watering leaves this much of the remaining time.
const MAX_PEOPLE = 200, COLOURS = 8;

const note = (state, text, id) => { state.news = [{ id, text }, ...state.news].slice(0, 6); };

export default {
  api: 1,
  players: { min: 1, max: 16 },
  tickRate: 0,
  world: true,

  setup() {
    return { coins: 20, plots: Array(W * H).fill(null), people: {}, joined: 0, news: [], harvested: 0, now: 0 };
  },

  onJoin(state, player, ctx) {
    state.now = ctx.now;
    const person = (state.people[player.id] ??= { colour: state.joined++ % COLOURS, planted: 0, watered: 0, picked: 0 });
    person.name = player.name;
    person.here = true;
    person.seen = ctx.now;
    // Forget whoever has been away the longest, so that the garden never outgrows its save.
    const away = Object.entries(state.people).filter(([, p]) => !p.here).sort((a, b) => a[1].seen - b[1].seen);
    while (Object.keys(state.people).length > MAX_PEOPLE && away.length) delete state.people[away.shift()[0]];
  },

  onLeave(state, player, ctx) {
    state.now = ctx.now;
    const person = state.people[player.id];
    if (!person) return;
    if (person.planted || person.watered || person.picked) { person.here = false; person.seen = ctx.now; }
    else delete state.people[player.id];
  },

  onMessage(state, player, msg, ctx) {
    if (!msg || typeof msg !== "object") ctx.reject("Unknown move");
    const person = state.people[player.id];
    if (!person) ctx.reject("You are not in this garden");
    const { type, plot, kind } = msg;
    if (!Number.isInteger(plot) || plot < 0 || plot >= W * H) ctx.reject("That is outside the garden");
    state.now = ctx.now;
    const here = state.plots[plot];

    if (type === "plant") {
      if (typeof kind !== "string" || !Object.hasOwn(CROPS, kind)) ctx.reject("There is no such seed");
      if (here) ctx.reject("Something is already there");
      const crop = CROPS[kind];
      if (state.coins < crop.price) ctx.reject("The garden does not have enough coins");
      state.coins -= crop.price;
      state.plots[plot] = { kind, by: player.id, from: ctx.now, ripe: ctx.now + crop.grows, wet: false };
      person.planted += 1;
    } else if (type === "place") {
      if (typeof kind !== "string" || !Object.hasOwn(DECOR, kind)) ctx.reject("There is no such thing");
      if (here) ctx.reject("Something is already there");
      // Keep enough for a seed, so that a garden can never get stuck.
      const growing = state.plots.some((p) => p && CROPS[p.kind]);
      if (state.coins < DECOR[kind] + (growing ? 0 : CROPS.radish.price)) ctx.reject("The garden does not have enough coins");
      state.coins -= DECOR[kind];
      state.plots[plot] = { kind, by: player.id };
      note(state, `added a ${kind}`, player.id);
    } else if (type === "water") {
      if (!here || !CROPS[here.kind]) ctx.reject("There is nothing to water");
      if (here.wet) ctx.reject("It has had enough water");
      if (here.ripe <= ctx.now) ctx.reject("It is ready to pick");
      here.wet = true;
      here.ripe = ctx.now + Math.round((here.ripe - ctx.now) * WATER);
      person.watered += 1;
    } else if (type === "pick") {
      if (!here || !CROPS[here.kind]) ctx.reject("There is nothing to pick");
      if (here.ripe > ctx.now) ctx.reject("It is not ready yet");
      state.coins += CROPS[here.kind].sells;
      state.harvested += 1;
      state.plots[plot] = null;
      person.picked += 1;
      if (here.kind !== "radish") note(state, `picked a ${here.kind}`, player.id);
    } else if (type === "remove") {
      if (!here) ctx.reject("There is nothing there");
      if (here.by !== player.id && state.people[here.by]) ctx.reject("Only the person who put it there can take it away");
      state.plots[plot] = null;
      // A garden with no coins and no plants gets one seed's worth.
      if (state.coins < CROPS.radish.price && !state.plots.some((p) => p && CROPS[p.kind])) state.coins = CROPS.radish.price;
    } else ctx.reject("Unknown move");
  },

  view(state) {
    const people = {};
    for (const [id, p] of Object.entries(state.people)) people[id] = { name: p.name, colour: p.colour, here: p.here, planted: p.planted, watered: p.watered, picked: p.picked };
    return { w: W, h: H, crops: CROPS, decor: DECOR, coins: state.coins, plots: state.plots, people, news: state.news, harvested: state.harvested, now: state.now };
  },
};
