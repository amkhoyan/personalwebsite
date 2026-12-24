// The front page's parts, and the page behind each link. Ids look like "coffee" or "gear/chemex".
import { DATA, T, UI, S, LANGS, lang, esc, asset, md, fmtDate, minutes, headline, hasLang, locEntry, locAny, notInLang,
  projects, posts, services, gear, latteArt, bookHref, sectionLang, withLang } from "./content.js";

export const view = { projectFilter: "all", coffeeTab: "equipment" };

const meta = items => {
  const shown = items.filter(Boolean);
  return shown.length ? `<ul class="meta">${shown.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
};
const back = (id, label) => `<a class="link back" href="#${id}">${label}</a>`;
const external = href => (/^https?:/.test(href) ? 'target="_blank" rel="noopener"' : "");
const tabs = (attr, current, items) => `<div class="tabs">${items.map(([id, label, n]) =>
  `<button data-${attr}="${esc(id)}" aria-pressed="${current === id}">${esc(label)} <small>${n}</small></button>`).join("")}</div>`;
const photo = (src, caption = "") => `<button class="photo-btn" data-src="${esc(asset(src))}" data-caption="${esc(caption)}">
  <img src="${esc(asset(src))}" alt="${esc(caption)}" loading="lazy">${caption ? `<span>${esc(caption)}</span>` : ""}</button>`;
const gearItem = g => `<a class="gear" href="#gear/${esc(g.slug)}">
  ${g.image ? `<img src="${esc(asset(g.image))}" alt="" loading="lazy">` : `<span class="no-photo"></span>`}
  <b>${esc(g.name)}</b>${g.notes ? `<span>${esc(g.notes)}</span>` : ""}</a>`;
const entry = (id, title, summary, side) => `<a class="entry" href="#${esc(id)}">
  <span><b>${esc(title)}</b>${summary ? `<span>${esc(summary)}</span>` : ""}</span>${side ? `<small>${esc(side)}</small>` : ""}</a>`;

const SECTION = {
  home() {
    const s = S();
    return `<h1>${esc(headline(s.headline))}</h1>
      <p class="lead">${esc(s.tagline)}</p>
      ${s.skills?.length ? `<h2>${T.whatIDo}</h2><div class="entries">${s.skills.map(k => k.open
        ? entry(k.open, k.title, k.description)
        : `<div class="entry"><span><b>${esc(k.title)}</b><span>${esc(k.description)}</span></span></div>`).join("")}</div>` : ""}
      ${s.stats?.length ? `<dl class="facts">${s.stats.map(x => `<dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd>`).join("")}</dl>` : ""}`;
  },
  about() {
    const s = S();
    return `<h1>${T.about}</h1>
      ${s.photo ? `<img class="portrait" src="${esc(asset(s.photo))}" alt="${esc(s.name)}">` : ""}
      <div class="prose">${md(s.about)}</div>
      ${s.now?.length ? `<h2>${T.rightNow}</h2><dl class="facts">${s.now.map(n => `<dt>${esc(n.label)}</dt><dd>${esc(n.value)}</dd>`).join("")}</dl>` : ""}
      ${s.facts?.length ? `<h2>${T.funFacts}</h2><ul class="prose">${s.facts.map(f => `<li>${esc(f?.text ?? f)}</li>`).join("")}</ul>` : ""}`;
  },
  projects() {
    const all = projects();
    const cats = Object.keys(T.categories).filter(c => all.some(p => p.category === c));
    if (!cats.includes(view.projectFilter)) view.projectFilter = "all";
    const shown = view.projectFilter === "all" ? all : all.filter(p => p.category === view.projectFilter);
    return `<h1>${T.projects}</h1><p class="lead">${T.projectsIntro}</p>
      ${cats.length > 1 ? tabs("filter", view.projectFilter, [["all", T.all, all.length], ...cats.map(c => [c, T.categories[c], all.filter(p => p.category === c).length])]) : ""}
      ${shown.length ? `<div class="entries">${shown.map(p => entry(`project/${p.slug}`, p.title, p.summary, p.year || T.status[p.status])).join("")}</div>` : `<p>${T.noProjects}</p>`}`;
  },
  writing() {
    const list = posts();
    return `<h1>${T.writing}</h1><p class="lead">${T.writingIntro}</p>
      ${list.length ? `<div class="entries">${list.map(p => entry(`post/${p.slug}`, p.title, p.summary, fmtDate(p.date))).join("")}</div>` : `<p>${T.noPosts}</p>`}`;
  },
  services() {
    const list = services();
    return `<h1>${T.services}</h1><p class="lead">${esc(S().services_intro || T.servicesIntro)}</p>
      ${list.length ? `<div class="entries">${list.map(sv => entry(`service/${sv.slug}`, sv.title, sv.summary, sv.duration)).join("")}</div>`
        : `<p>${T.noServices}</p><p><a class="btn" href="#contact">${T.sayHi}</a></p>`}`;
  },
  coffee() {
    const items = gear(), art = latteArt();
    const equipment = ["brewer", "grinder", "other"].map(t => [t, items.filter(g => (g.type || "other") === t)]).filter(([, list]) => list.length)
      .map(([t, list]) => `<h2>${T.gearTypes[t]}</h2><div class="gear-list">${list.map(gearItem).join("")}</div>`).join("");
    return `<h1>${T.coffee}</h1><p class="lead">${T.coffeeIntro}</p>
      ${tabs("coffee-tab", view.coffeeTab, [["equipment", T.equipment, items.length], ["latte", T.latteArt, art.length]])}
      ${view.coffeeTab === "equipment" ? equipment || `<p>${T.noGear}</p>`
        : art.length ? `<div class="photos">${art.map(a => photo(a.image, a.caption)).join("")}</div>` : `<p>${T.noArt}</p>`}`;
  },
  resume() {
    const s = S();
    return `<div class="resume-head"><div><h1>${esc(s.name)}</h1>
        ${s.resume_title ? `<p>${esc(s.resume_title)}</p>` : ""}${meta([s.location, s.email])}</div>
        <div class="actions no-print">
          ${s.resume_pdf ? `<a class="btn" href="${esc(asset(s.resume_pdf))}" target="_blank" rel="noopener" download>${T.downloadPdf}</a>` : ""}
          <button class="btn quiet" data-print>${T.print}</button></div></div>
      ${s.resume_summary ? `<p class="lead">${esc(s.resume_summary)}</p>` : ""}
      <h2>${T.experience}</h2>
      ${(s.resume || []).map((r, i) => `<article class="job" id="job-${i}"><h3>${esc(r.role)}</h3>${meta([r.org, r.when])}
        ${r.description ? `<div class="prose">${md(r.description)}</div>` : ""}</article>`).join("")}
      ${s.resume_skills?.length ? `<h2>${T.skills}</h2><dl class="facts">${s.resume_skills.map(g => `<dt>${esc(g.title)}</dt><dd>${esc((g.items || []).join(", "))}</dd>`).join("")}</dl>` : ""}
      ${s.education?.length ? `<h2>${T.education}</h2><dl class="facts">${s.education.map(e => `<dt>${esc(e.school)}</dt><dd>${esc([e.degree, e.when].filter(Boolean).join(", "))}</dd>`).join("")}</dl>` : ""}
      ${s.resume_languages?.length ? `<h2>${T.languages}</h2><dl class="facts">${s.resume_languages.map(l => `<dt>${esc(l.language)}</dt><dd>${esc(l.level)}</dd>`).join("")}</dl>` : ""}`;
  },
  contact() {
    const s = S();
    const row = (href, label, value) => `<a class="entry" href="${esc(href)}" ${external(href)}><span><b>${esc(label)}</b>${value ? `<span>${esc(value)}</span>` : ""}</span></a>`;
    return `<h1>${T.contactTitle}</h1><p class="lead">${T.contactIntro}</p><div class="entries">
      ${s.email ? row(`mailto:${s.email}`, T.email, s.email) : ""}${(s.links || []).map(l => row(l.url, l.label, l.handle)).join("")}</div>`;
  },
};

const ITEM = {
  project: {
    find: slug => DATA.projects.find(p => p.slug === slug), title: raw => locEntry(raw).title,
    html(raw) {
      const d = locEntry(raw);
      return `${back("projects", T.allProjects)}${notInLang(raw)}
        ${d.image ? `<img class="cover" src="${esc(asset(d.image))}" alt="">` : ""}
        <h1>${esc(d.title)}</h1>${meta([T.categories[d.category] || d.category, T.status[d.status] || d.status, d.role, d.year])}
        <p class="lead">${esc(d.summary)}</p>${d.body ? `<div class="prose">${md(d.body)}</div>` : ""}
        ${meta(d.tags || [])}${d.link ? `<p><a class="btn" href="${esc(d.link)}" target="_blank" rel="noopener">${T.visit}</a></p>` : ""}`;
    },
  },
  service: {
    find: slug => (DATA.services || []).find(p => p.slug === slug), title: raw => locEntry(raw).title,
    html(raw) {
      const d = locEntry(raw), href = bookHref(d);
      return `${back("services", T.backToServices)}${notInLang(raw)}
        ${d.image ? `<img class="cover" src="${esc(asset(d.image))}" alt="">` : ""}
        <h1>${esc(d.title)}</h1>${meta([d.price || T.priceOnRequest, d.duration, d.format && (T.formats[d.format] || d.format)])}
        ${d.summary ? `<p class="lead">${esc(d.summary)}</p>` : ""}
        <p><a class="btn" href="${esc(href)}" ${external(href)}>${T.book}</a></p>
        ${d.includes?.length ? `<h2>${T.included}</h2><ul class="prose">${d.includes.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
        ${d.body ? `<div class="prose">${md(d.body)}</div>` : ""}`;
    },
  },
  gear: {
    find: slug => (DATA.coffee?.equipment || []).find(p => p.slug === slug), title: raw => locAny(raw).name,
    html(raw) {
      const d = locAny(raw), photos = (d.photos || []).map(p => p?.photo ?? p).filter(Boolean);
      return `${back("coffee", T.backToCoffee)}<div class="${d.image ? "with-photo" : ""}">
        ${d.image ? photo(d.image).replace("photo-btn", "photo-btn tall") : ""}
        <div><h1>${esc(d.name)}</h1>${meta([T.gearTypes[d.type] || d.type, d.since && T.usingSince(d.since)])}
        ${d.notes ? `<p class="lead">${esc(d.notes)}</p>` : ""}${d.body ? `<div class="prose">${md(d.body)}</div>` : ""}
        ${d.link ? `<p><a class="btn" href="${esc(d.link)}" target="_blank" rel="noopener">${T.visit}</a></p>` : ""}
        ${photos.length ? `<div class="photos">${photos.map(p => photo(p)).join("")}</div>` : ""}</div></div>`;
    },
  },
  post: {
    find: slug => DATA.posts.find(p => p.slug === slug), title: raw => locEntry(raw).title,
    html(raw) {
      const d = locEntry(raw);
      return `${back("writing", T.allPosts)}${notInLang(raw)}<h1>${esc(d.title)}</h1>
        ${meta([d.date && fmtDate(d.date), T.minRead(minutes(d.body))])}<div class="prose">${md(d.body)}</div>`;
    },
  },
};

// Returns { title, html, lang } for an id, or null if there is no such page.
export function page(id) {
  const [kind, slug] = id.split("/");
  const l = sectionLang(id);
  if (!slug) return Object.hasOwn(SECTION, id) ? withLang(l, () => ({ lang: l, title: id === "home" ? S().name : T.files[id], html: SECTION[id]() })) : null;
  const def = Object.hasOwn(ITEM, kind) && ITEM[kind], raw = def && def.find(slug);
  return raw ? withLang(l, () => ({ lang: l, title: def.title(raw), html: def.html(raw) })) : null;
}

/* ---------- The front page ---------- */

const link = (id, text, more = "") => `<a class="item" href="#${esc(id)}"><span>${esc(text)}</span>${more ? ` <small>${esc(more)}</small>` : ""}</a>`;
const years = when => [...new Set(String(when || "").match(/\d{4}/g) || [])].join("–");

// The parts of the front page. app.js decides how they are arranged.
const PART = {
  intro: () => `<p>${esc(headline(S().headline))}</p>`,
  about() {
    const s = S(), now = (s.now || []).filter(n => n.value !== s.location);
    return `<p>${esc(String(s.about || "").split(/\n\n/)[0])}</p>${now.map(n => `<p class="aside"><small>${esc(n.label)}: ${esc(n.value)}</small></p>`).join("")}`;
  },
  projects: () => projects().map(p => link(`project/${p.slug}`, p.title, p.summary)).join(" "),
  services: () => services().map(sv => link(`service/${sv.slug}`, sv.title, sv.duration)).join(" "),
  coffee() {
    const list = gear(), shown = list.filter(g => g.image).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 4);
    return `<p class="names">${list.map((g, i) => `<a href="#gear/${esc(g.slug)}">${esc(g.name)}${i < list.length - 1 ? "," : ""}</a>`).join(" ")}</p>
      <p class="pictures">${shown.map(g => `<a href="#gear/${esc(g.slug)}"><img src="${esc(asset(g.image))}" alt="${esc(g.name)}"></a>`).join(" ")}</p>`;
  },
  resume: () => (S().resume || []).map((j, i) => {
    const when = years((DATA.settings?.en?.resume || [])[i]?.when);
    return link("resume", j.org, [String(j.role || "").split(",")[0], when].filter(Boolean).join(", "));
  }).join(" "),
  writing: () => posts().slice(0, 5).map(p => link(`post/${p.slug}`, p.title)).join(" "),
};

// Sections with nothing in them yet are left out.
export function parts() {
  return Object.entries(PART).map(([id, make]) => {
    const l = sectionLang(id === "intro" ? "home" : id);
    return withLang(l, () => ({ id, lang: l, title: id === "intro" ? "" : T.files[id], html: make() }));
  }).filter(p => p.html.trim());
}
