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

// Visitor tracking: Cloudflare Web Analytics (cookie-free, no consent banner
// needed). The token comes from Cloudflare → Analytics & Logs → Web Analytics
// → mkhn.xyz → "Manage site" (the JS snippet's "token"). It is public: it ends
// up in the page anyway. Set it as the GitHub Actions variable CF_BEACON_TOKEN
// or paste it below. Empty = no tracking. The CMS (/admin) is never tracked.
const CF_BEACON_TOKEN = process.env.CF_BEACON_TOKEN || "";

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

if (CF_BEACON_TOKEN) {
  const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: CF_BEACON_TOKEN })}'></script>`;
  const pages = await htmlFiles(OUT);
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    if (html.includes("</head>") && !html.includes("cloudflareinsights.com")) {
      await writeFile(page, html.replace("</head>", `${beacon}\n</head>`));
    }
  }
  console.log(`Cloudflare Web Analytics added to ${pages.length} pages`);
} else {
  console.log("Cloudflare Web Analytics: no CF_BEACON_TOKEN, tracking skipped");
}
