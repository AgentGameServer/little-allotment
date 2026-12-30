// Every plant and ornament, drawn in a 40 by 40 box. These are our own drawings, never anything a player wrote.
"use strict";
const leaf = (x, y, turn, long = 10, fill = "#4f9a35") => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0C${long * .3} ${-long * .4} ${long * .8} ${-long * .35} ${long} 0C${long * .8} ${long * .35} ${long * .3} ${long * .4} 0 0Z" fill="${fill}"/>`;
const petals = Array.from({ length: 10 }, (_, i) => leaf(20, 13, i * 36, 10, i % 2 ? "#ffc928" : "#f7a81b")).join("");
const ART = {
  radish: `${leaf(20, 22, -120, 13)}${leaf(20, 22, -60, 13)}${leaf(20, 22, -90, 15, "#68b347")}<path d="M20 20c8 0 9 6 7 10-2 3-5 4-7 7-2-3-5-4-7-7-2-4-1-10 7-10z" fill="#dd3560"/><path d="M15 25c0-2 2-3 3-3" stroke="#ffb3c6" stroke-width="1.600" fill="none" stroke-linecap="round"/>`,
  carrot: `${leaf(20, 18, -125, 13)}${leaf(20, 18, -55, 13)}${leaf(20, 18, -90, 16, "#68b347")}<path d="M12 17c5-3 11-3 16 0-1 9-4 16-8 21-4-5-7-12-8-21z" fill="#f47c20"/><path d="M14 23h5M22 27h4M16 31h4" stroke="#c95a0c" stroke-width="1.500" stroke-linecap="round"/>`,
  sunflower: `<path d="M20 37V14" stroke="#4f9a35" stroke-width="2.600" stroke-linecap="round"/>${leaf(20, 30, -25, 11)}${leaf(20, 33, 205, 11)}${petals}<circle cx="20" cy="13" r="5" fill="#6b3f1d"/>`,
  pumpkin: `${leaf(20, 17, 200, 14)}${leaf(20, 17, -20, 14)}<ellipse cx="12.500" cy="26" rx="8" ry="9" fill="#e2701a"/><ellipse cx="27.500" cy="26" rx="8" ry="9" fill="#e2701a"/><ellipse cx="20" cy="26" rx="7.500" ry="10" fill="#f58a2c"/><path d="M20 17c0-3 1-5 3-6" stroke="#4d6b2a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  sprout: `<path d="M20 35v-9" stroke="#68b347" stroke-width="2.400" stroke-linecap="round"/>${leaf(20, 27, -35, 9, "#7ccf5a")}${leaf(20, 28, 215, 9, "#7ccf5a")}`,
  path: `<g fill="#d8cdb5"><rect x="3" y="4" width="15" height="13" rx="4"/><rect x="21" y="3" width="16" height="11" rx="4"/><rect x="4" y="20" width="12" height="16" rx="4"/><rect x="19" y="17" width="18" height="19" rx="5"/></g>`,
  hedge: `<path d="M5 35V17c0-5 5-8 8-5 2-6 12-6 14 0 4-3 8 0 8 5v18z" fill="#3b7a2a"/><g fill="#5fa344"><circle cx="13" cy="19" r="2.500"/><circle cx="22" cy="15" r="2.500"/><circle cx="28" cy="23" r="2.500"/><circle cx="17" cy="28" r="2.500"/></g>`,
  lantern: `<path d="M20 37V18" stroke="#3a3226" stroke-width="3"/><circle cx="20" cy="13" r="12" fill="#ffe27a" opacity=".4"/><path d="M14 7h12l-2 12h-8z" fill="#ffd54a" stroke="#3a3226" stroke-width="2" stroke-linejoin="round"/><path d="M13 7l7-4 7 4zM14 37h12" fill="#3a3226" stroke="#3a3226" stroke-width="2" stroke-linejoin="round"/>`,
  bench: `<path d="M5 14h30M5 19h30M4 25h32" stroke="#9c5f2e" stroke-width="3.600" stroke-linecap="round"/><path d="M8 12v23M32 12v23" stroke="#5f3a21" stroke-width="3" stroke-linecap="round"/>`,
  pond: `<ellipse cx="20" cy="21" rx="18" ry="15" fill="#cfc4a8"/><ellipse cx="20" cy="21" rx="15" ry="12" fill="#4aa3cf"/><path d="M10 18c3-2 5 2 8 0M20 27c3-2 5 2 8 0" stroke="#bfe6f7" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M26 17a4 3 0 1 0 3 2l-3 1z" fill="#5fa344"/>`,
  water: `<path d="M10 17h15v16H10z" fill="#4c86a8"/><path d="M25 27l9-11M31 13l6 5" stroke="#4c86a8" stroke-width="3" stroke-linecap="round"/><path d="M11 17c0-9 13-9 13 0" stroke="#35637e" stroke-width="2.600" fill="none"/>`,
  remove: `<path d="M20 5v18" stroke="#9c5f2e" stroke-width="3.600" stroke-linecap="round"/><path d="M14 5h12" stroke="#9c5f2e" stroke-width="3.600" stroke-linecap="round"/><path d="M12 21h16v7c0 5-4 8-8 10-4-2-8-5-8-10z" fill="#8b98a3"/>`,
};
const art = (kind, className = "") => `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="${className}">${ART[kind]}</g></svg>`;
