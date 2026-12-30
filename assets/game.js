"use strict";
const COLOURS = ["#c2410c", "#2563a8", "#7a3fa0", "#b3262e", "#0f7a6c", "#a16207", "#c13584", "#46536b"];
let view = null, plots = [], tool = "radish", offset = null, wasLive = false;

// Garden time runs on the server, and stands still while nobody is here. Views carry it, and we count on from there.
const now = () => performance.now() + offset;
const wait = (ms) => { const s = Math.ceil(ms / 1000); return s < 60 ? `${s} s` : `${Math.ceil(s / 60)} min`; };
const isCrop = (plot) => !!plot && Object.hasOwn(view.crops, plot.kind);

function build() {
  el("garden").style.setProperty("--w", view.w);
  plots = view.plots.map((_, i) => {
    const button = make("button");
    button.type = "button";
    button.onclick = () => use(i);
    button.onpointerenter = button.onfocus = () => describe(i);
    return button;
  });
  el("garden").replaceChildren(...plots);

  const tools = [["water", "Water"], ...Object.entries(view.crops).map(([kind, c]) => [kind, `${kind[0].toUpperCase() + kind.slice(1)}, ${c.price}`]),
    ...Object.entries(view.decor).map(([kind, price]) => [kind, `${kind[0].toUpperCase() + kind.slice(1)}, ${price}`]), ["remove", "Dig up"]];
  el("shed").replaceChildren(...tools.map(([kind, label]) => {
    const button = make("button");
    button.type = "button";
    button.innerHTML = art(kind);
    button.append(label);
    button.dataset.kind = kind;
    button.setAttribute("aria-pressed", String(kind === tool));
    button.onclick = () => {
      tool = kind;
      for (const b of el("shed").children) b.setAttribute("aria-pressed", String(b === button));
      const crop = view.crops[kind];
      el("hint").textContent = crop ? `A ${kind} seed costs ${crop.price}, takes ${wait(crop.grows)} and sells for ${crop.sells}.`
        : kind === "water" ? "Water a plant once and it grows faster." : kind === "remove" ? "Dig up something you put there." : `A ${kind} costs ${view.decor[kind]} and stays for good.`;
    };
    return button;
  }));
}

/** A tap does the sensible thing: pick what is ripe, water what is dry, and otherwise use the chosen tool. */
function use(i) {
  if (!Room.live) return;
  const plot = view.plots[i];
  if (tool === "remove") return Room.move({ type: "remove", plot: i });
  if (isCrop(plot)) {
    if (plot.ripe <= now()) return Room.move({ type: "pick", plot: i });
    if (!plot.wet) return Room.move({ type: "water", plot: i });
    return describe(i);
  }
  if (plot) return describe(i);
  if (tool === "water") return Room.say("Choose a seed first");
  Room.move({ type: view.crops[tool] ? "plant" : "place", plot: i, kind: tool });
}

function describe(i) {
  const plot = view.plots[i];
  if (!plot) return;
  const by = view.people[plot.by] ? ` ${isCrop(plot) ? "Planted" : "Put here"} by ${Room.nameOf(plot.by, { [plot.by]: view.people[plot.by].name }).replace(/^You$/, "you")}.` : "";
  const state = !isCrop(plot) ? "" : plot.ripe <= now() ? " is ready to pick" : ` needs ${wait(plot.ripe - now())}${plot.wet ? "" : ". Tap to water it"}`;
  el("hint").textContent = `${isCrop(plot) ? "This" : "A"} ${plot.kind}${state}.${by}`;
}

/** Plants grow between messages, so this also runs on a timer. */
function grow() {
  if (!view) return;
  view.plots.forEach((plot, i) => {
    const button = plots[i], crop = isCrop(plot), ripe = crop && plot.ripe <= now();
    const part = crop ? Math.min(1, Math.max(0, (now() - plot.from) / (plot.ripe - plot.from))) : 1;
    const look = !plot ? "" : crop && part < .3 ? "sprout" : plot.kind;
    const className = [crop && plot.wet && !ripe && "wet", plot && !crop && "lawn", ripe && "ripe"].filter(Boolean).join(" ");
    if (button.className !== className) button.className = className;
    if (button.dataset.look !== look) { button.dataset.look = look; button.innerHTML = look ? art(look, "plant") : ""; }
    if (crop) button.style.setProperty("--grown", part < .3 ? .7 + part : (.45 + part * .55).toFixed(2));
    else button.style.removeProperty("--grown");
    const label = `Plot ${i + 1}: ${plot ? plot.kind + (ripe ? ", ready to pick" : crop ? ", growing" : "") : "empty"}`;
    if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
  });
}

function render(m) {
  view = m.view;
  if (!plots.length) { build(); el("hint").textContent = "Pick a seed below, then tap a plot. Everyone shares the coins."; }
  const measured = view.now - performance.now();
  offset = offset === null || (m.status === "live" && !wasLive) ? measured : Math.max(offset, measured);
  wasLive = m.status === "live";
  grow();
  el("coins").textContent = `${view.coins} ${view.coins === 1 ? "coin" : "coins"}`;
  for (const b of el("shed").children) { const price = view.crops[b.dataset.kind]?.price ?? view.decor[b.dataset.kind] ?? 0; b.style.opacity = price > view.coins ? .5 : ""; }
  el("shed").hidden = !Room.live;
  el("keep").hidden = !m.me || m.room.signedIn !== false;
  const name = (id) => Room.nameOf(id, { [id]: view.people[id]?.name });
  el("news").replaceChildren(...(view.news.length ? view.news.map((n) => make("li", "", `${name(n.id)} ${n.text}`)) : [make("li", "", "Nothing yet")]));
  const top = Object.entries(view.people).filter(([, p]) => p.planted + p.watered + p.picked).sort((a, b) => b[1].picked - a[1].picked).slice(0, 6);
  el("gardeners").replaceChildren(...(top.length ? top.map(([id, p]) => make("li", "", `${name(id)}: ${p.planted} planted, ${p.picked} picked`)) : [make("li", "", "Nobody has planted anything")]));
}

setInterval(grow, 1000);
el("signIn").onclick = () => Room.send({ type: "signIn" });
Room.start({ min: 1, render, colour: (id, m) => COLOURS[m.view.people[id]?.colour] });
