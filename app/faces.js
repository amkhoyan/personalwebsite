// How each card looks on the wall. Every section has its own design; the styling is in style.css.
import { esc, asset } from "./content.js";

const line = c => `${c.title ? `<b>${esc(c.title)}</b>` : ""}${c.sub ? `<span>${esc(c.sub)}</span>` : ""}`;

// cell: what is inside one part of the card. art: a drawing behind all of them.
// placed: the engine lays the parts out. liquid: they are tanks. glyph: drawn on the card's back.
export const FACES = {
  home: {
    placed: true, liquid: true, bare: true,
    cell: c => `<span class="tank"><canvas aria-hidden="true"></canvas></span><span class="text"><b>${esc(c.title)}</b><strong>${esc(c.big)}</strong></span>`,
    glyph: '<path d="M9 7 7 2l3.4 2.2L12 1.5l1.6 2.7L17 2l-2 5a7.8 7.8 0 1 1-6 0Z"/>',
  },
  about: {
    cell: line,
    // The land runs on past the frame, so the peaks keep their shape on a card of any width.
    art: `<svg class="scene" viewBox="90 0 230 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle class="sun" cx="238" cy="34" r="15"/>
      <path class="far" d="M-900 160 20 142 72 124 120 84 158 42q12-10 24 0l36 40 40 26 30-24q8-6 16 0l34 34 52 22 900 36v60H-900Z"/>
      <path class="snow" d="m137 65 21-23q12-10 24 0l22 25-14-5-11 9-11-10-12 9-8-8ZM277 93l11-9q8-6 16 0l12 12-10-3-8 6-9-6Z"/>
      <path class="near" d="M-900 140H40q80-14 170-2t150 0h940v70H-900Z"/></svg>`,
    glyph: '<path d="M2 19 9 7l4 6 2-3 7 9Z"/><circle cx="18" cy="5" r="2"/>',
  },
  projects: {
    cell: line,
    glyph: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/>',
  },
  writing: {
    cell: c => (c.title ? line(c) : `<span class="blank">${esc(c.sub)}</span>`),
    glyph: '<path d="M4 20l1.2-5L16 4.2a2 2 0 0 1 3 0l.8.8a2 2 0 0 1 0 3L9 18.8Z"/><path d="m14 6 4 4"/>',
  },
  coffee: {
    placed: true,
    cell: c => `<span class="print">${c.photo ? `<img src="${esc(asset(c.photo))}" alt="" draggable="false">` : ""}</span><span class="name">${esc(c.title)}</span>`,
    glyph: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3"/>',
  },
  services: {
    // "90 min" becomes a big 90 on the ticket's stub.
    cell: c => {
      const [, n, unit] = String(c.sub || "").match(/^(\d+)\s*(.*)$/) || [null, "", c.sub];
      return `<span class="stub">${n ? `<strong>${n}</strong>` : ""}${esc(unit)}</span><b>${esc(c.title)}</b>`;
    },
    glyph: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4Z"/><path d="M9 7v2M9 11v2M9 15v2"/>',
  },
  resume: {
    cell: c => `<span class="line"><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></span><span class="span" style="--from:${c.from}%;--long:${c.long}%"></span>`,
    glyph: '<path d="M3 5h8M8 10h7M12 15h6M16 20h5"/>',
  },
  contact: {
    cell: c => `<b>${esc(c.title)}</b>${c.sub ? `<small>${esc(c.sub)}</small>` : ""}`,
    art: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g vector-effect="non-scaling-stroke">
      <path class="side" vector-effect="non-scaling-stroke" d="M0 0 50 50 0 100ZM100 0 50 50l50 50Z"/><path class="low" vector-effect="non-scaling-stroke" d="M0 100 46 42q4-4 8 0l46 58Z"/>
      <path class="flap" vector-effect="non-scaling-stroke" d="M0 0h100L54 44q-4 4-8 0Z"/></g></svg>`,
    glyph: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 7 9 6 9-6"/>',
  },
};
