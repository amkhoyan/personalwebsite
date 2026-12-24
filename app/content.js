// Interface text in both languages, and access to the content that is edited at /admin.
export const LANGS = ["en", "hy"];
export const DEFAULT_LANG = "en";

export const UI = {
  en: {
    about: "About", projects: "Projects", writing: "Writing", resume: "Resume", coffee: "Coffee", services: "Services", sayHi: "Get in touch",
    files: { home: "Home", about: "About", projects: "Projects", writing: "Writing", coffee: "Coffee", services: "Services", resume: "Resume", contact: "Contact" },
    moreAbout: "About me", coffeeCorner: "My coffee corner",
    whatIDo: "What I'm into", featured: "Featured projects", fromCoffee: "From my coffee corner", seeAll: "See all",
    projectsIntro: "Things I've worked on, at work and outside of it.",
    all: "All", allProjects: "← All projects", allPosts: "← All posts", visit: "Visit",
    categories: { product: "Product", tech: "Tech", community: "Community", volunteering: "Volunteering", creative: "Creative", education: "Education", sport: "Sport", personal: "Personal", love: "For the love of it" },
    status: { live: "Live", ongoing: "Ongoing", completed: "Completed", archived: "Archived" },
    writingIntro: "Occasional notes on product, coffee and whatever else is on my mind.", noProjects: "Nothing here yet. Check back soon.",
    coffeeIntro: "The gear on my counter and the milk I've poured.", equipment: "Equipment", latteArt: "Latte art",
    gearTypes: { brewer: "Brewers", grinder: "Grinders", other: "Other gear" }, noGear: "No gear added yet.",
    servicesIntro: "Help with your coffee setup — especially espresso.", priceOnRequest: "Price on request", book: "Book", included: "What's included", backToServices: "← Services",
    formats: { online: "Online", in_person: "In person", both: "Online or in person" }, noServices: "Services are coming soon. Meanwhile, say hi!", details: "Details", backToCoffee: "← Coffee", usingSince: y => `Using since ${y}`, noArt: "No latte art yet. Still practising.",
    minRead: n => `${n} min read`, noPosts: "Nothing here yet. Check back soon.",
    notInLang: "This page isn't available in English yet.", readIn: "Read in English",
    rightNow: "Right now", funFacts: "Fun facts", print: "Print",
    experience: "Experience", education: "Education", skills: "Skills", languages: "Languages", downloadPdf: "Download PDF",
    contactTitle: "Get in touch", contactIntro: "Happy to talk about product, coffee or anything else. Email is the best way to reach me.", email: "Email",
    loadError: "Couldn't load the site content. If you're running it locally, start it with “npm run dev”.",
    shuffle: "Shuffle", shuffleHint: "Shuffle the cards", close: "Close", pieces: n => `${n} pieces`, sessions: n => `${n} sessions`,
    loading: "Loading…",
  },
  hy: {
    about: "Իմ մասին", projects: "Նախագծեր", writing: "Գրառումներ", resume: "Ռեզյումե", coffee: "Սուրճ", services: "Ծառայություններ", sayHi: "Կապվել",
    files: { home: "Գլխավոր", about: "Իմ մասին", projects: "Նախագծեր", writing: "Գրառումներ", coffee: "Սուրճ", services: "Ծառայություններ", resume: "Ռեզյումե", contact: "Կապ" },
    moreAbout: "Իմ մասին", coffeeCorner: "Իմ սուրճի անկյունը",
    whatIDo: "Ինչն է ինձ հետաքրքրում", featured: "Ընտրված նախագծեր", fromCoffee: "Իմ սուրճի անկյունից", seeAll: "Տեսնել բոլորը",
    projectsIntro: "Նախագծեր, որոնց վրա աշխատել եմ՝ աշխատանքում և դրանից դուրս։",
    all: "Բոլորը", allProjects: "← Բոլոր նախագծերը", allPosts: "← Բոլոր գրառումները", visit: "Դիտել",
    categories: { product: "Պրոդուկտ", tech: "Տեխնոլոգիա", community: "Համայնք", volunteering: "Կամավորություն", creative: "Ստեղծագործական", education: "Կրթություն", sport: "Սպորտ", personal: "Անձնական", love: "Հոգու համար" },
    status: { live: "Գործող", ongoing: "Ընթացքում", completed: "Ավարտված", archived: "Արխիվ" },
    writingIntro: "Ժամանակ առ ժամանակ գրառումներ պրոդուկտի, սուրճի և այն մասին, ինչ մտքովս անցնում է։", noProjects: "Դեռ ոչինչ չկա — շուտով։",
    coffeeIntro: "Իմ սուրճի պարագաները և լատե արտը։", equipment: "Պարագաներ", latteArt: "Լատե արտ",
    gearTypes: { brewer: "Եփող սարքեր", grinder: "Աղացներ", other: "Այլ պարագաներ" }, noGear: "Պարագաներ դեռ չկան։",
    servicesIntro: "Օգնություն սուրճի սարքավորումների հարցում՝ հատկապես էսպրեսոյի։", priceOnRequest: "Գինը՝ ըստ պահանջի", book: "Ամրագրել", included: "Ինչ է ներառված", backToServices: "← Ծառայություններ",
    formats: { online: "Առցանց", in_person: "Անձամբ", both: "Առցանց կամ անձամբ" }, noServices: "Ծառայությունները շուտով։ Մինչ այդ՝ գրեք ինձ։", details: "Մանրամասներ", backToCoffee: "← Սուրճ", usingSince: y => `Օգտագործում եմ ${y}-ից`, noArt: "Լատե արտ դեռ չկա — դեռ վարժվում եմ։",
    minRead: n => `${n} րոպե`, noPosts: "Դեռ ոչինչ չկա — շուտով։",
    notInLang: "Այս էջը դեռ հասանելի չէ հայերենով։", readIn: "Կարդալ հայերենով",
    rightNow: "Այս պահին", funFacts: "Հետաքրքիր փաստեր", print: "Տպել",
    experience: "Աշխատանքային փորձ", education: "Կրթություն", skills: "Հմտություններ", languages: "Լեզուներ", downloadPdf: "Ներբեռնել PDF",
    contactTitle: "Կապ", contactIntro: "Ուրախ կլինեմ զրուցել պրոդուկտի, սուրճի կամ ցանկացած այլ թեմայի շուրջ։ Ինձ հետ կապվելու լավագույն ձևը էլ. փոստն է։", email: "Էլ. փոստ",
    loadError: "Չհաջողվեց բեռնել կայքի բովանդակությունը։",
    shuffle: "Խառնել", shuffleHint: "Խառնել քարտերը", close: "Փակել", pieces: n => `${n} իր`, sessions: n => `${n} ծառայություն`,
    loading: "Բեռնվում է…",
  },
};

/* ---------- Language ---------- */
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};
export function pickLang() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(fromUrl)) return fromUrl;
  const saved = store.get("lang");
  if (LANGS.includes(saved)) return saved;
  return (navigator.language || "").toLowerCase().startsWith("hy") ? "hy" : DEFAULT_LANG;
}
export let lang = pickLang();
export let T = UI[lang];

const isObj = v => v && typeof v === "object" && !Array.isArray(v);
const isEmpty = v => v == null || v === "" || (Array.isArray(v) && !v.length);
// Untranslated fields fall back to English, item by item.
function merge(base, cur) {
  if (Array.isArray(base) || Array.isArray(cur)) {
    if (!Array.isArray(cur) || !cur.length) return base;
    return cur.map((c, i) => (isObj(c) && isObj(base?.[i]) ? merge(base[i], c) : c));
  }
  if (isObj(base) && isObj(cur)) {
    const out = { ...base };
    for (const k in cur) if (!isEmpty(cur[k])) out[k] = merge(base[k], cur[k]);
    return out;
  }
  return isEmpty(cur) ? base : cur;
}
export const loc = entry => merge(entry?.[DEFAULT_LANG] || {}, entry?.[lang] || {});
// Projects and posts can be written in just one language. An entry exists in a
// language when it has a title there; it's hidden from that language's lists.
export const hasLang = (entry, l = lang) => !isEmpty(entry?.[l]?.title);
const otherLang = entry => LANGS.find(l => hasLang(entry, l));
export const locEntry = entry => {
  if (hasLang(entry)) return loc(entry);
  const l = otherLang(entry);
  return l ? merge(entry?.[DEFAULT_LANG] || {}, entry[l]) : loc(entry);
};
export const notInLang = raw => {
  if (hasLang(raw)) return "";
  const l = otherLang(raw);
  return l ? `<div class="notice">${T.notInLang} <button class="link-btn" data-lang="${l}" lang="${l}">${UI[l].readIn}</button></div>` : "";
};

/* ---------- Helpers ---------- */
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Uploaded images are stored as /images/...; make them relative so the site also works from a sub-path.
export const asset = p => String(p || "").replace(/^\/+/, "");
// In the CMS, **stars** in the headline mark a word. This design sets the line in one voice.
export const headline = s => String(s ?? "").replace(/\*\*/g, "");
export const md = s => (window.marked && window.DOMPurify ? DOMPurify.sanitize(marked.parse(s || "")) : `<p>${esc(s)}</p>`);
const HY_MONTHS = ["հնվ", "փտվ", "մրտ", "ապր", "մյս", "հնս", "հլս", "օգս", "սեպ", "հոկ", "նոյ", "դեկ"];
export const fmtDate = d => {
  const date = new Date(String(d).slice(0, 10) + "T00:00");
  if (isNaN(date)) return esc(d);
  // Not every browser ships Armenian date names, so format those by hand.
  if (lang === "hy") return `${date.getDate()} ${HY_MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};
export const minutes = body => Math.max(1, Math.round(String(body || "").split(/\s+/).length / 200));


/* ---------- Content ---------- */
export let DATA = { settings: {}, projects: [], posts: [] };
export const setData = data => { DATA = data; };
export const S = () => loc(DATA.settings);
export const projects = () => DATA.projects
  .filter(p => hasLang(p))
  .map(p => ({ slug: p.slug, ...loc(p) }))
  .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.year || "").localeCompare(String(a.year || "")));
export const posts = () => DATA.posts
  .filter(p => hasLang(p))
  .map(p => ({ slug: p.slug, ...loc(p) }))
  .filter(p => !p.draft)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

export const services = () => (DATA.services || [])
  .filter(e => hasLang(e))
  .map(e => ({ slug: e.slug, ...loc(e) }))
  .filter(x => !x.draft)
  .sort((a, b) => (a.order ?? 10) - (b.order ?? 10) || String(a.title).localeCompare(String(b.title)));
// Book: the service's booking link, or an email to you with the service named.
export const bookHref = sv => sv.booking_url || `mailto:${S().email || ""}?subject=${encodeURIComponent(`${T.services}: ${sv.title}`)}`;

// Coffee entries show in every language: the current one first, then any other.
export const locAny = entry => merge(LANGS.filter(l => l !== lang).reduce((acc, l) => merge(acc, entry?.[l] || {}), {}), entry?.[lang] || {});
export const gear = () => (DATA.coffee?.equipment || []).map(e => ({ slug: e.slug, ...locAny(e) })).filter(e => e.name);
export const latteArt = () => (DATA.coffee?.latte_art || []).map(e => ({ slug: e.slug, ...locAny(e) })).filter(e => e.image)
  .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

// Each section can have its translation switched off in the CMS (Site settings →
// Translations). Visitors then see that section in English, whatever is filled in.
const SECTIONS = ["home", "about", "projects", "writing", "coffee", "services", "resume", "contact"];
const sectionOf = id => ({ project: "projects", post: "writing", gear: "coffee", service: "services" })[id.split("/")[0]] || id;
export const sectionLang = id => {
  const on = DATA.settings?.[DEFAULT_LANG]?.translations?.[sectionOf(id)];
  return lang !== DEFAULT_LANG && SECTIONS.includes(sectionOf(id)) && on === false ? DEFAULT_LANG : lang;
};
export function withLang(l, fn) {
  const prev = [lang, T];
  lang = l; T = UI[l];
  try { return fn(); } finally { [lang, T] = prev; }
}


export function setLang(next) {
  lang = next;
  T = UI[lang];
  store.set("lang", lang);
}
