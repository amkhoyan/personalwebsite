/**
 * Page-open counter for mkhn.xyz (Cloudflare Worker + D1).
 *
 * Same idea as Gortsiqner's tool counter (functions/api/usage.ts there):
 *
 *   POST /hit  JSON {page}  → 204. Adds 1 to today's counter for that page
 *              in the environment (prod/dev) the page runs on.
 *
 * Storage is one row per (UTC day, environment, page) holding a number, in
 * table page_opens (schema.sql). No visit rows, no IP (not even hashed), no
 * user agent, no cookies, no referrer. A counter can't tell visitors apart.
 * Read the numbers in Cloudflare → D1 → mkhn-stats → Console, e.g.
 *   SELECT page, SUM(opens) FROM page_opens GROUP BY page ORDER BY 2 DESC;
 */

// Pages are "/", "/lucy", "/gym", "404" and the like.
const PAGE = /^(\/[a-z0-9-]*(\/[a-z0-9-]+)*|404)$/;
const MAX_PAGE = 64;

function envOf(origin) {
  let host = "";
  try { host = new URL(origin).hostname; } catch { return null; }
  if (host === "mkhn.xyz" || host === "www.mkhn.xyz") return "prod";
  if (host === "localhost" || host === "127.0.0.1") return "dev";
  return null; // any other site: not ours, ignore
}

function reply(status, origin) {
  const headers = { "cache-control": "no-store", "x-robots-tag": "noindex" };
  if (origin) {
    headers["access-control-allow-origin"] = origin;
    headers["access-control-allow-methods"] = "POST";
    headers["access-control-allow-headers"] = "content-type";
    headers["vary"] = "origin";
  }
  return new Response(null, { status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin") || "";
    const where = envOf(origin);
    if (url.pathname !== "/hit") return reply(404);
    if (!where) return reply(403);
    if (request.method === "OPTIONS") return reply(204, origin);
    if (request.method !== "POST") return reply(405, origin);

    let body;
    try { body = await request.json(); } catch { return reply(400, origin); }
    const page = typeof body?.page === "string" ? body.page : "";
    if (!page || page.length > MAX_PAGE || !PAGE.test(page)) return reply(400, origin);

    await env.STATS_DB.prepare(
      "INSERT INTO page_opens (day, env, page, opens) VALUES (strftime('%Y-%m-%d','now'), ?, ?, 1) " +
        "ON CONFLICT (day, env, page) DO UPDATE SET opens = opens + 1"
    ).bind(where, page).run();
    return reply(204, origin);
  },
};
