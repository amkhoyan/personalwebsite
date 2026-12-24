// The front page: a wall of cards filled with liquid, a button that shuffles them, and a panel
// that a card opens into. Card places, the shuffle and the liquid come from engine.wasm.
import { T, UI, S, LANGS, lang, setLang, setData, esc, asset } from "./content.js";
import { cards, page, view } from "./pages.js";
import { loadEngine } from "./engine.js";

const $ = id => document.getElementById(id);
const map = $("map"), panel = $("panel"), panelBody = $("panel-body"), shuffleBtn = $("shuffle"), dock = $("dock");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = () => innerWidth < 760;
const HEAD = 30, GAP = 6; // a card's title row, and the space between cards
const between = (a, b) => a + Math.random() * (b - a);

let engine = null;     // null when WebAssembly is missing: the cards then sit in a plain grid
let deck = [];         // the cards: { id, el, cells, weight, need, rect }
let flying = null;     // the shuffle under way: { from, to, pile, start, done }
let size = { w: 0, h: 0 };
const tanks = new Set(); // every canvas with liquid in it

/* ---------- Liquid ---------- */

// level and target run from 0 (dry) to 1 (brim).
function makeTank(canvas, level) {
  const tank = { canvas, ctx: canvas.getContext("2d"), surface: engine.surface(), level: 0, target: level, rest: level, w: 0, h: 0, shift: Math.floor(Math.random() * 999), wet: false, tilt: 0, busy: 0, hidden: false };
  tanks.add(tank);
  return tank;
}
function dropTank(tank) { tank.surface.free(); tanks.delete(tank); }
function sizeTank(tank, w, h, scale) {
  const cap = Math.min(scale, 1000 / w, Math.sqrt(engine.maxPixels / (w * h)));
  tank.w = Math.max(2, Math.round(w * cap));
  tank.h = Math.max(2, Math.round(h * cap));
  if (tank.canvas.width !== tank.w) tank.canvas.width = tank.w;
  if (tank.canvas.height !== tank.h) tank.canvas.height = tank.h;
  tank.wet = true;
}
function drawTank(tank, t, steps) {
  if (tank.hidden || !tank.w) return;
  tank.level += (tank.target - tank.level) * (1 - Math.pow(0.93, steps));
  if (tank.level < 0.004 && tank.target === 0) {
    if (tank.wet) tank.ctx.clearRect(0, 0, tank.w, tank.h);
    tank.wet = false;
    return;
  }
  tank.wet = true;
  for (let i = 0; i < steps; i++) tank.surface.step(tank.tilt);
  tank.surface.paint(tank.ctx, tank.w, tank.h, tank.h * (1 - tank.level), t, tank.shift);
}

/* ---------- Building the cards ---------- */

function cellHtml(c) {
  const inner = `<span class="tank"><canvas aria-hidden="true"></canvas>${c.photo ? `<img src="${esc(asset(c.photo))}" alt="" draggable="false">` : ""}</span>
    <span class="text">${c.title ? `<b>${esc(c.title)}</b>` : ""}${c.big ? `<strong>${esc(c.big)}</strong>` : ""}${c.sub ? `<span>${esc(c.sub)}</span>` : ""}</span>`;
  return c.href
    ? `<a class="cell" href="${esc(c.href)}" ${/^https?:/.test(c.href) ? 'target="_blank" rel="noopener"' : ""} title="${esc(c.sub || c.title)}">${inner}</a>`
    : `<button class="cell" data-open="${esc(c.open)}" ${c.anchor ? `data-anchor="${c.anchor}"` : ""} aria-label="${esc([c.title, c.big || c.sub].filter(Boolean).join(". "))}">${inner}</button>`;
}

const pickLevel = c => (c.dry ? 0 : c.full ? between(0.84, 0.92) : Math.random() < 0.62 ? between(0.6, 0.93) : Math.random() < 0.4 ? between(0.08, 0.2) : 0);

function build() {
  const old = new Map(deck.map(c => [c.id, c]));
  deck.forEach(c => c.cells.forEach(x => x.tank && dropTank(x.tank)));
  map.innerHTML = "";
  deck = cards().map(card => {
    const el = document.createElement("section");
    el.className = "card" + (card.solo ? " solo" : "");
    el.dataset.card = card.id;
    el.lang = card.lang;
    el.setAttribute("aria-label", card.title);
    el.innerHTML = `<div class="face front">
        ${card.solo ? "" : `<header><button data-open="${card.id}">${esc(card.title)}</button><span>${esc(card.side ?? "")}</span></header>`}
        <div class="cells">${card.cells.map(cellHtml).join("")}</div></div>
      <div class="face back" aria-hidden="true"><svg viewBox="0 0 100 120"><path d="M38 34 30 10l14 9 6-13 6 13 14-9-8 24a38 38 0 1 1-24 0Z"/></svg></div>`;
    map.appendChild(el);
    const was = old.get(card.id);
    const cells = [...el.querySelectorAll(".cell")].map((node, i) => {
      const c = card.cells[i], level = was?.cells[i]?.level ?? pickLevel(c);
      const cell = { ...c, node, level, weight: c.weight || 1 };
      if (engine) {
        cell.tank = makeTank(node.querySelector("canvas"), level);
        node.tank = cell.tank;
        cell.tank.level = was?.cells[i]?.tank?.level ?? 0;
      } else if (level > 0.3) node.classList.add("full");
      node.classList.toggle("glow", level > 0.5);
      return cell;
    });
    return { ...card, el, cells, rect: was?.rect };
  });
}

/* ---------- Layout ---------- */

function measure() {
  const w = map.clientWidth;
  // The button stands taller than the dock; on wide screens the cards stay clear of it.
  const free = innerHeight - dock.offsetHeight - GAP * 2 - (narrow() ? 0 : 42);
  // Phones scroll: the cards need more height than one screen has.
  size = { w, h: narrow() ? Math.max(free, 1240) : Math.max(free, 560) };
  map.style.height = size.h + "px";
}

function newPlaces(previous) {
  const k = narrow() ? 0.8 : Math.min(1.25, Math.max(0.8, size.w / 1440));
  return engine.deal(deck.map(c => c.weight), deck.map(c => c.need.map(n => n * k)), previous, size.w, size.h, (Math.random() * 2 ** 31) | 1);
}

// Cells sit inside their card as percentages, so they follow while it changes size.
function placeCells(card, [, , w, h]) {
  const iw = w - GAP * 2, ih = h - GAP * 2 - (card.solo ? 0 : HEAD);
  const total = card.cells.reduce((sum, c) => sum + c.weight, 0);
  // Very small shares are lifted so that every cell can be seen and pressed.
  const rects = engine.deal(card.cells.map(c => Math.max(c.weight, total * 0.07)), card.cells.map(() => [104, 60]), null, iw, ih, (Math.random() * 2 ** 31) | 1);
  const scale = Math.min(0.5, Math.sqrt(420000 / (size.w * Math.min(size.h, innerHeight))));
  card.cells.forEach(({ node, tank }, i) => {
    const [x, y, cw, ch] = rects[i];
    node.style.cssText = `left:${x / iw * 100}%;top:${y / ih * 100}%;width:${cw / iw * 100}%;height:${ch / ih * 100}%`;
    sizeTank(tank, Math.max(4, cw - 4), Math.max(4, ch - 4), scale);
  });
}

function pose(card, [x, y, w, h, tilt = 0, turn = 0, order = 0]) {
  const s = card.el.style;
  s.width = w - GAP + "px";
  s.height = h - GAP + "px";
  s.zIndex = order;
  s.transform = tilt || turn
    ? `translate(${x + GAP / 2}px,${y + GAP / 2}px) rotate(${tilt}deg) rotateY(${turn * 180}deg)`
    : `translate(${x + GAP / 2}px,${y + GAP / 2}px)`;
  card.el.classList.toggle("down", turn > 0.5);
}

function settle() {
  deck.forEach(card => { placeCells(card, card.rect); pose(card, card.rect); });
}

function relayout() {
  measure();
  if (!engine) return;
  finishFlight();
  const places = newPlaces(null);
  deck.forEach((card, i) => { card.rect = places[i]; });
  settle();
  if (calm.matches) drawStill();
}

/* ---------- Shuffle ---------- */

function pile() {
  const w = narrow() ? 120 : 160, h = w * 1.4;
  const middle = scrollY + (innerHeight - dock.offsetHeight) / 2 - map.offsetTop;
  return [(size.w - w) / 2, Math.min(Math.max(middle - h / 2, 0), size.h - h), w, h];
}

function refill() {
  deck.forEach(card => card.cells.forEach(cell => {
    cell.level = pickLevel(cell);
    cell.node.classList.toggle("glow", cell.level > 0.5);
    if (cell.tank) { cell.tank.target = cell.tank.rest = cell.level; }
  }));
}

function shuffle() {
  if (flying) return;
  if (!engine) {
    deck.map(c => c.el).sort(() => Math.random() - 0.5).forEach(el => map.appendChild(el));
    return;
  }
  const from = deck.map(c => c.rect), to = newPlaces(from);
  if (calm.matches) {
    deck.forEach((card, i) => { card.rect = to[i]; });
    refill();
    settle();
    drawStill();
    return;
  }
  launch(from, to, 0);
}

// `skip` starts part-way: the first visit opens with the deck already gathered.
function launch(from, to, skip) {
  flying = { from, to, pile: pile(), start: performance.now() - skip * 1000, length: engine.flightTime(deck.length), swapped: false };
  flying.half = flying.length - 0.56 - 0.045 * deck.length - 0.2; // face down, mid-riffle
  map.classList.add("flying");
  shuffleBtn.setAttribute("aria-disabled", "true");
  fruit.target = 0.12;
  fruit.surface.poke(Math.random(), -5);
}

function finishFlight() {
  if (!flying) return;
  if (!flying.swapped) swapFaces();
  deck.forEach((card, i) => { card.rect = flying.to[i]; pose(card, card.rect); });
  flying = null;
  map.classList.remove("flying");
  shuffleBtn.removeAttribute("aria-disabled");
  fruit.target = fruit.rest;
}

// While every card is face down, its cells quietly take their new places, empty.
function swapFaces() {
  flying.swapped = true;
  refill();
  deck.forEach((card, i) => {
    placeCells(card, flying.to[i]);
    card.cells.forEach(c => { c.tank.level = 0; c.tank.surface.still(); });
  });
}

function fly(now) {
  const t = (now - flying.start) / 1000;
  if (t >= flying.half && !flying.swapped) swapFaces();
  if (t >= flying.length) return finishFlight();
  engine.flight(flying.from, flying.to, flying.pile, t).forEach((p, i) => {
    const card = deck[i], speed = card.lastX == null ? 0 : p[0] - card.lastX;
    card.lastX = p[0];
    const landing = flying.swapped && p[5] < 0.5;
    card.cells.forEach(c => {
      c.tank.hidden = p[5] >= 0.5;
      c.tank.tilt = Math.max(-0.7, Math.min(0.7, -speed * 0.03));
      if (landing && !card.landed && c.tank.target > 0) c.tank.surface.poke(Math.random(), between(-5, 5));
    });
    card.landed = landing;
    pose(card, p);
  });
  fruit.target = 0.12 + (fruit.rest - 0.12) * Math.max(0, (t - flying.half) / (flying.length - flying.half));
}

/* ---------- The loop ---------- */

let fruit = null, pool = null; // the liquid in the button, and in the open panel
let last = 0, lag = 0, odd = false;

function frame(now) {
  requestAnimationFrame(frame);
  const wasFlying = !!flying;
  if (flying) fly(now);
  if (wasFlying && !flying) deck.forEach(card => { card.lastX = null; card.landed = false; card.cells.forEach(c => { c.tank.hidden = false; c.tank.tilt = 0; }); });
  // Liquid is drawn at half the screen's rate, which is plenty for something this thick.
  odd = !odd;
  if (odd) return;
  lag = Math.min(lag + (now - last) * 60 / 1000, 6);
  last = now;
  const steps = Math.floor(lag);
  lag -= steps;
  if (!steps) return;
  const t = now / 1000;
  engine.light(t);
  drawTank(fruit, t, steps);
  if (!panel.hidden) drawTank(pool, t, steps);
  if (!panel.hidden && panel.classList.contains("open")) return; // the cards are covered
  const top = scrollY - map.offsetTop, bottom = top + innerHeight;
  deck.forEach(card => {
    const r = card.rect;
    if (!flying && r && (r[1] > bottom || r[1] + r[3] < top)) return;
    card.cells.forEach(c => drawTank(c.tank, t, steps));
  });
}

// For visitors who prefer less motion: one still picture.
function drawStill() {
  engine.light(4);
  for (const tank of tanks) {
    if (tank === pool && panel.hidden) continue;
    tank.level = tank.target;
    tank.wet = true;
    drawTank(tank, 4, 1);
  }
}

/* ---------- Opening a card ---------- */

let openId = null, opener = null, closing = null;
const cardFor = id => deck.find(c => c.id === ({ project: "projects", post: "writing", gear: "coffee", service: "services" }[id.split("/")[0]] || id));

function fillPanel(id, anchor) {
  const p = page(id);
  $("panel-title").textContent = p.title;
  panelBody.lang = p.lang;
  panelBody.innerHTML = p.html;
  panel.dataset.page = id;
  panelBody.scrollTop = 0;
  if (anchor) document.getElementById(anchor)?.scrollIntoView();
}

function clipFrom(el) {
  const box = panel.getBoundingClientRect(), r = (el || shuffleBtn).getBoundingClientRect();
  const side = n => Math.max(0, n) + "px";
  return `inset(${side(r.top - box.top)} ${side(box.right - r.right)} ${side(box.bottom - r.bottom)} ${side(r.left - box.left)} round 8px)`;
}
const FULL = "inset(0px 0px 0px 0px round 12px)";
const animate = (frames, ms) => panel.animate(frames, { duration: calm.matches ? 0 : ms, easing: "cubic-bezier(.3,.9,.25,1)", fill: "both" });

function openPage(id, from, anchor) {
  if (!page(id)) return closePage();
  const fresh = !openId;
  if (closing) { closing.cancel(); closing = null; }
  openId = id;
  if (!fresh) return fillPanel(id, anchor), panel.focus({ preventScroll: true });
  finishFlight();
  opener = from || cardFor(id)?.el.querySelector("[data-open]");
  panel.hidden = false;
  fillPanel(id, anchor);
  map.inert = true;
  document.body.classList.add("reading");
  if (engine) {
    sizeTank(pool, panel.clientWidth, panel.clientHeight, 0.4);
    pool.level = 1; // it starts as a full card and drains to a puddle
    pool.target = 0.05;
    pool.surface.still();
    pool.surface.poke(Math.random(), 5);
    if (calm.matches) drawStill();
  }
  const source = from?.closest(".cell") || cardFor(id)?.el;
  animate([{ clipPath: clipFrom(source) }, { clipPath: FULL }], 520).finished.then(() => { if (openId) panel.classList.add("open"); }, () => {});
  panel.focus({ preventScroll: true });
}

function closePage() {
  if (!openId) return;
  const id = openId;
  openId = null;
  panel.classList.remove("open");
  map.inert = false;
  document.body.classList.remove("reading");
  const target = opener?.isConnected ? opener.closest(".cell") || opener.closest(".card") : cardFor(id)?.el;
  if (pool) pool.target = 1;
  const anim = closing = animate([{ clipPath: FULL, opacity: 1 }, { clipPath: clipFrom(target), opacity: 1, offset: 0.85 }, { clipPath: clipFrom(target), opacity: 0 }], 380);
  anim.finished.then(() => {
    if (closing !== anim) return;
    closing = null;
    panel.hidden = true;
    anim.cancel();
  }, () => {});
  if (opener?.isConnected) opener.focus({ preventScroll: true });
}

// The address says what is open, so links can be shared and the back button closes a card.
const currentId = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };
function go(id, from, anchor) {
  if (id === openId) return anchor && document.getElementById(anchor)?.scrollIntoView();
  history.pushState(null, "", id ? "#" + id : location.pathname + location.search);
  id ? openPage(id, from, anchor) : closePage();
}
const follow = () => { const id = currentId(); if (id !== (openId || "")) id ? openPage(id) : closePage(); };
addEventListener("popstate", follow);
addEventListener("hashchange", follow);

function lightbox(src, caption) {
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML = `<img src="${esc(src)}" alt="${esc(caption)}">${caption ? `<p>${esc(caption)}</p>` : ""}`;
  box.onclick = () => box.close();
  box.onclose = () => box.remove();
  document.body.appendChild(box);
  box.showModal();
}

/* ---------- Labels and language ---------- */

function renderDock() {
  const s = S();
  document.documentElement.lang = lang;
  document.title = s.name || "";
  dock.querySelector(".who").innerHTML = `<b>${esc(s.name)}</b><span>${esc(s.location || "")}</span>`;
  dock.querySelector(".shuffle-label").textContent = T.shuffle;
  shuffleBtn.setAttribute("aria-label", T.shuffleHint);
  $("close").setAttribute("aria-label", T.close);
  dock.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
}

function switchLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  setLang(next);
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  finishFlight();
  renderDock();
  build();
  if (engine) { settle(); if (calm.matches) drawStill(); }
  if (openId) fillPanel(openId);
}

/* ---------- Events ---------- */

document.addEventListener("click", e => {
  const hit = sel => e.target.closest(sel);
  let el;
  if ((el = hit("[data-lang]"))) return switchLang(el.dataset.lang);
  if (hit("#close")) return go("");
  if (hit("#shuffle")) {
    if (openId) go("");
    return shuffle();
  }
  if (hit("[data-print]")) return print();
  if ((el = hit("[data-src]"))) return lightbox(el.dataset.src, el.dataset.caption);
  if ((el = hit("[data-filter]"))) { view.projectFilter = el.dataset.filter; return fillPanel(openId); }
  if ((el = hit("[data-coffee-tab]"))) { view.coffeeTab = el.dataset.coffeeTab; return fillPanel(openId); }
  if (flying && hit(".card")) return e.preventDefault();
  if ((el = hit("[data-open]"))) return go(el.dataset.open, el.closest(".map, .dock") ? el : null, el.dataset.anchor);
  // The rest of a card opens its section.
  if ((el = hit(".card")) && !hit("a")) go(el.dataset.card, el.querySelector("[data-open]"));
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && openId && !document.querySelector("dialog[open]")) go("");
  if (e.key === "Tab" && openId) {
    // Keep the focus inside the open card.
    const stops = [...panel.querySelectorAll("a[href], button")];
    const first = stops[0], end = stops[stops.length - 1], at = document.activeElement;
    if (e.shiftKey && (at === first || at === panel)) { e.preventDefault(); end.focus(); }
    else if (!e.shiftKey && at === end) { e.preventDefault(); first.focus(); }
  }
});

// Pointing at a cell fills it to the brim and stirs it.
const brim = node => { if (node?.tank && !calm.matches) { node.tank.target = 0.97; node.classList.add("glow"); } };
const ebb = node => { if (node?.tank && !calm.matches) { node.tank.target = node.tank.rest; node.classList.toggle("glow", node.tank.rest > 0.5); } };
map.addEventListener("pointerover", e => { const c = e.target.closest(".cell"); if (c && !c.contains(e.relatedTarget)) brim(c); });
map.addEventListener("pointerout", e => { const c = e.target.closest(".cell"); if (c && !c.contains(e.relatedTarget)) ebb(c); });
map.addEventListener("focusin", e => brim(e.target.closest(".cell")));
map.addEventListener("focusout", e => ebb(e.target.closest(".cell")));
map.addEventListener("pointermove", e => {
  const c = e.target.closest(".cell");
  if (!c?.tank || calm.matches) return;
  const r = c.getBoundingClientRect();
  c.tank.surface.poke((e.clientX - r.left) / r.width, Math.max(-1.2, Math.min(1.2, e.movementY * 0.12 || Math.abs(e.movementX) * 0.05)));
});
shuffleBtn.addEventListener("pointerenter", () => { if (fruit && !calm.matches) fruit.surface.poke(Math.random(), 3); });

let resizeTimer;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Phone browsers resize when their address bar hides. That should not move the cards.
    if (map.clientWidth === size.w && (narrow() || Math.abs(innerHeight - lastHeight) < 2)) return;
    lastHeight = innerHeight;
    relayout();
    if (openId && pool) { sizeTank(pool, panel.clientWidth, panel.clientHeight, 0.4); if (calm.matches) drawStill(); }
  }, 120);
});
let lastHeight = innerHeight;

/* ---------- Start ---------- */

async function start() {
  document.getElementById("prerender")?.remove();
  renderDock();
  const content = fetch("content/index.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const engineReady = loadEngine().catch(err => (console.warn("Cards will stay still:", err), null));
  try {
    setData(await content);
  } catch (err) {
    console.error(err);
    map.innerHTML = `<p class="status">${esc(T.loadError)}</p>`;
    return;
  }
  engine = await engineReady;
  document.body.classList.toggle("plain", !engine);
  renderDock();
  if (!engine) { build(); follow(); return; }

  fruit = makeTank(shuffleBtn.querySelector("canvas"), 0.8);
  sizeTank(fruit, 96, 96, 1);
  pool = makeTank(panel.querySelector("canvas"), 0);
  build();
  relayout();
  const landing = currentId() && page(currentId());
  if (landing) openPage(currentId());
  else if (!calm.matches) launch(deck.map(c => c.rect), deck.map(c => c.rect), 0.38 + 0.045 * deck.length);
  if (calm.matches) drawStill();
  else requestAnimationFrame(now => { last = now; frame(now); });
}
start();
