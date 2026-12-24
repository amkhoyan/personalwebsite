// The front page is loose type on a dark yellow ground. "Click me" knocks every word off the
// page, lets them fall, and sets them again in a new arrangement.
import { T, S, LANGS, lang, setLang, setData, esc } from "./content.js";
import { page, parts, view } from "./pages.js";

const $ = id => document.getElementById(id);
const front = $("front"), pageEl = $("page"), ground = $("ground"), button = $("click-me"), root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const between = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];

/* ---------- Arranging the front page ---------- */

// Each arrangement is a class in style.css. The first part listed is set the largest.
const LAYOUTS = ["stacked", "sided", "centred", "running", "stepped"];
let mix = { layout: "stacked", order: null, dark: false };

function newMix() {
  const order = [...mix.order];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Something else leads every time.
  if (order[0] === mix.order[0]) order.push(order.shift());
  return { layout: pick(LAYOUTS.filter(l => l !== mix.layout)), order, dark: !mix.dark };
}

function arrange() {
  front.className = "front " + mix.layout;
  mix.order.forEach((id, i) => {
    const el = front.querySelector(`[data-part="${id}"]`);
    if (!el) return;
    el.dataset.slot = i;
    front.appendChild(el);
  });
}

// Every word gets a span of its own, so that it can fall on its own.
function loosen(el) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), texts = [];
  while (walk.nextNode()) texts.push(walk.currentNode);
  for (const text of texts) {
    const bits = text.data.split(/(\s+)/);
    text.replaceWith(...bits.filter(Boolean).map(bit => {
      if (!bit.trim()) return " ";
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = bit;
      return span;
    }));
  }
}

function renderFront() {
  const list = parts();
  mix.order = mix.order ? [...mix.order.filter(id => list.some(p => p.id === id)), ...list.map(p => p.id).filter(id => !mix.order.includes(id))] : list.map(p => p.id);
  front.innerHTML = list.map(p => `<section class="part" data-part="${p.id}" lang="${p.lang}">
    ${p.title ? `<h2><a href="#${p.id}">${esc(p.title)}</a></h2>` : ""}<div class="body">${p.html}</div></section>`).join("");
  loosen(front);
  arrange();
}

/* ---------- The click ---------- */

const FALL = 0.95, RISE = 0.7, GRAVITY = 2600;
let falling = 0; // the running animation frame, or 0

const INK = { dark: "#dfa91f", light: "#1a1300" }, GROUND = { dark: "#171204", light: "#c9960f" }; // as in style.css
const side = () => (mix.dark ? "dark" : "light");

function paintGround() {
  root.classList.toggle("dark", mix.dark);
  root.classList.remove("spreading");
  ground.className = "ground";
  document.querySelector('meta[name="theme-color"]').content = GROUND[side()];
}

// The new ground spreads out from the button as a growing circle. Whatever it reaches changes
// colour at that moment, so nothing is ever lost against its background.
const SPREAD = 0.6;
function startSpread(hx, hy, flock) {
  const reach = Math.hypot(Math.max(hx, innerWidth - hx), Math.max(hy, innerHeight - hy)) + 20;
  const waiting = [...document.querySelectorAll(".who > *, .reach > *, .lang > *")].map(el => {
    const b = el.getBoundingClientRect();
    return { el, x: b.left + b.width / 2, y: b.top + b.height / 2 };
  }).concat(flock);
  const touched = [];
  root.classList.add("spreading");
  ground.className = "ground to-" + side();
  button.style.setProperty("--ink", INK[side()]);
  button.style.setProperty("--bg", GROUND[side()]);
  return {
    grow(t) {
      const radius = reach * Math.min(1, t / SPREAD) ** 1.6;
      ground.style.clipPath = `circle(${radius}px at ${hx}px ${hy}px)`;
      for (let i = waiting.length - 1; i >= 0; i--) {
        const p = waiting[i];
        if (radius < reach && Math.hypot(p.x - hx, p.y - hy) > radius) continue;
        p.el.style.color = INK[side()];
        if (p.el.tagName === "IMG") p.el.dataset.on = side();
        touched.push(p.el);
        waiting.splice(i, 1);
      }
    },
    end() {
      paintGround();
      ground.style.clipPath = "";
      button.style.removeProperty("--ink");
      button.style.removeProperty("--bg");
      touched.forEach(el => { el.style.color = ""; delete el.dataset.on; });
    },
  };
}

function clickMe() {
  if (falling) return;
  if (!pageEl.hidden) {
    // On a section's page: go back to the front, which then falls apart.
    history.pushState(null, "", location.pathname + location.search);
    follow();
  }
  const pieces = [...front.querySelectorAll(".w, img")];
  if (calm.matches) {
    mix = newMix();
    arrange();
    paintGround();
    scrollTo(0, 0);
    return;
  }

  const before = pieces.map(el => el.getBoundingClientRect());
  mix = newMix();
  arrange();
  scrollTo({ top: 0, behavior: "instant" });
  const after = pieces.map(el => el.getBoundingClientRect());

  const hit = button.getBoundingClientRect(), hx = hit.left + hit.width / 2, hy = hit.top + hit.height / 2;
  const floor = innerHeight, wide = root.clientWidth;
  const seen = r => r.bottom > -40 && r.top < floor + 40;
  const flock = [];
  pieces.forEach((el, i) => {
    const a = before[i], b = after[i];
    if (!a.width || !b.width || (!seen(a) && !seen(b))) return;
    const x = a.left + a.width / 2, y = seen(a) ? a.top + a.height / 2 : floor + between(20, 200);
    const away = Math.atan2(y - hy, x - hx) + between(-0.5, 0.5), push = between(250, 900);
    flock.push({
      el, x, y, turn: 0, size: a.height / b.height,
      vx: Math.cos(away) * push, vy: Math.sin(away) * push * 0.4 - between(250, 850), spin: between(-420, 420),
      half: a.height / 2, halfWide: a.width / 2, toX: b.left + b.width / 2, toY: b.top + b.height / 2, wait: between(0, 0.28), from: null,
    });
  });
  const place = p => { p.el.style.transform = `translate(${p.x - p.toX}px,${p.y - p.toY}px) rotate(${p.turn}deg) scale(${p.scale ?? p.size})`; };
  flock.forEach(place);
  front.classList.add("loose");
  button.classList.add("hit");

  let start = 0, last = 0, spread = null;
  const step = now => {
    start ||= now;
    const t = (now - start) / 1000, dt = Math.min(0.033, (now - (last || now)) / 1000);
    last = now;
    for (const p of flock) {
      const r = (t - FALL - p.wait) / RISE;
      if (r < 0) {
        p.vy += GRAVITY * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.turn += p.spin * dt;
        if (p.y > floor - p.half && p.vy > 0) { p.y = floor - p.half; p.vy *= -0.38; p.vx *= 0.7; p.spin *= 0.5; }
        if (p.x < p.halfWide && p.vx < 0) { p.x = p.halfWide; p.vx *= -0.6; }
        if (p.x > wide - p.halfWide && p.vx > 0) { p.x = wide - p.halfWide; p.vx *= -0.6; }
      } else {
        p.from ||= { x: p.x, y: p.y, turn: p.turn % 360 };
        const k = Math.min(1, r), e = 1 - Math.pow(1 - k, 4);
        p.x = p.from.x + (p.toX - p.from.x) * e;
        p.y = p.from.y + (p.toY - p.from.y) * e;
        p.turn = p.from.turn * (1 - e);
        p.scale = p.size + (1 - p.size) * e;
      }
      place(p);
    }
    if (t > FALL - 0.15) (spread ||= startSpread(hx, hy, flock)).grow(t - FALL + 0.15);
    if (t < FALL + 0.28 + RISE) falling = requestAnimationFrame(step);
    else land();
  };
  land = () => {
    cancelAnimationFrame(falling);
    spread ? spread.end() : paintGround();
    falling = 0;
    flock.forEach(p => { p.el.style.transform = ""; });
    front.classList.remove("loose");
    button.classList.remove("hit");
  };
  falling = requestAnimationFrame(step);
}
let land = () => {}; // puts the words down at once

/* ---------- Pages behind the links ---------- */

const currentId = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };
let shown = "", frontScroll = 0;

function showPage(id) {
  const p = page(id);
  pageEl.lang = p.lang;
  pageEl.innerHTML = `${id.includes("/") ? "" : `<a class="link back" href="#">${esc(T.goHome)}</a>`}${p.html}`;
  pageEl.dataset.page = id;
}

// The address says what is open, so links can be shared and the back button works.
function follow() {
  const id = currentId(), known = id && id !== "home" && page(id);
  if (known) {
    if (falling) land();
    if (!shown) frontScroll = scrollY;
    shown = id;
    showPage(id);
    front.hidden = true;
    pageEl.hidden = false;
    scrollTo({ top: 0, behavior: "instant" });
    pageEl.focus({ preventScroll: true });
  } else {
    pageEl.hidden = true;
    front.hidden = false;
    if (shown) scrollTo({ top: frontScroll, behavior: "instant" });
    shown = "";
  }
}
addEventListener("hashchange", follow);
addEventListener("popstate", follow);

function lightbox(src, caption) {
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML = `<img src="${esc(src)}" alt="${esc(caption)}">${caption ? `<p>${esc(caption)}</p>` : ""}`;
  box.onclick = () => box.close();
  box.onclose = () => box.remove();
  document.body.appendChild(box);
  box.showModal();
}

/* ---------- Header and language ---------- */

function renderTop() {
  const s = S(), external = 'target="_blank" rel="noopener"';
  root.lang = lang;
  document.title = s.name || "";
  // "Product Manager · Mobile · …" -> "Product Manager"
  const role = String(s.resume_title || "").split("·")[0].trim();
  $("who").innerHTML = `<a href="#">${esc(s.name)}</a><span>${esc([role, s.location].filter(Boolean).join(", "))}</span>`;
  $("reach").innerHTML = `${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""}${(s.links || []).map(l => `<a href="${esc(l.url)}" ${external}>${esc(l.label)}</a>`).join("")}`;
  button.querySelector("span").textContent = T.clickMe;
  document.querySelectorAll(".lang [data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
}

function switchLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  if (falling) land();
  setLang(next);
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  renderTop();
  renderFront();
  if (shown) showPage(shown);
}

document.addEventListener("click", e => {
  const hit = sel => e.target.closest(sel);
  let el;
  if ((el = hit("[data-lang]"))) return switchLang(el.dataset.lang);
  if (hit("#click-me")) return clickMe();
  if (hit("[data-print]")) return print();
  if ((el = hit("[data-src]"))) return lightbox(el.dataset.src, el.dataset.caption);
  if ((el = hit("[data-filter]"))) { view.projectFilter = el.dataset.filter; return showPage(shown); }
  if ((el = hit("[data-coffee-tab]"))) { view.coffeeTab = el.dataset.coffeeTab; return showPage(shown); }
  if ((el = hit('a[href="#"]'))) {
    e.preventDefault();
    if (!shown) return scrollTo({ top: 0, behavior: calm.matches ? "instant" : "smooth" });
    history.pushState(null, "", location.pathname + location.search);
    follow();
  }
});
addEventListener("resize", () => { if (falling) land(); });

/* ---------- Start ---------- */

// The button's edge: a burst of soft points.
$("burst").setAttribute("d", Array.from({ length: 197 }, (_, i) => {
  const a = i / 196 * Math.PI * 2, r = 88 + 9 * Math.cos(a * 14);
  return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join("") + "Z");

$("prerender")?.remove();
renderTop();
try {
  const res = await fetch("content/index.json", { cache: "no-cache" });
  if (!res.ok) throw new Error(res.status);
  setData(await res.json());
  renderTop();
  renderFront();
  follow();
} catch (err) {
  console.error(err);
  front.innerHTML = `<p>${esc(T.loadError)}</p>`;
}
