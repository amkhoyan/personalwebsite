// Builds the deployable site into _site/: static files plus everything
// generated from content/ (see site.mjs). Run by GitHub Actions on every push.
import { cp, mkdir, rm, writeFile, access, readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateSite } from "./site.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = join(ROOT, "_site");

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const item of ["admin", "content", "images", "gym", "lucy", "404.html", "CNAME"]) {
  try {
    await access(join(ROOT, item));
    await cp(join(ROOT, item), join(OUT, item), { recursive: true });
  } catch {}
}
const { files } = await generateSite();
for (const [path, content] of Object.entries(files)) {
  await mkdir(dirname(join(OUT, path)), { recursive: true });
  await writeFile(join(OUT, path), content);
}
console.log(`_site/ built: ${Object.keys(files).join(", ")}`);

// Page-open counter (stats/): same approach as Gortsiqner's tool counter. The
// deploy workflow sets STATS_URL to the Cloudflare Worker's address after
// deploying it; without it the site builds with no tracking. /admin (the CMS)
// is never counted.
const STATS_URL = process.env.STATS_URL || "";

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path !== join(OUT, "admin")) out.push(...(await htmlFiles(path)));
    } else if (entry.name.endsWith(".html")) out.push(path);
  }
  return out;
}

if (STATS_URL) {
  await cp(join(ROOT, "stats", "ping.js"), join(OUT, "stats.js"));
  const pages = await htmlFiles(OUT);
  for (const page of pages) {
    const extra = page === join(OUT, "404.html") ? ' data-page="404"' : "";
    const tag = `<script defer src="/stats.js" data-stats="${STATS_URL.replace(/\/$/, "")}/hit"${extra}></script>`;
    const html = await readFile(page, "utf8");
    if (html.includes("</head>")) await writeFile(page, html.replace("</head>", `${tag}\n</head>`));
  }
  console.log(`Page counter added to ${pages.length} pages`);
} else {
  console.log("No STATS_URL: page counter skipped");
}
