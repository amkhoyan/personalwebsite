-- D1 schema for the page-open counter (stats/worker.js). Already applied to
-- the live database; to recreate:
--   npx wrangler d1 execute mkhn-stats --remote --file=stats/schema.sql
-- One number per UTC day, environment ('prod' | 'dev') and page. No visitor data.
CREATE TABLE IF NOT EXISTS page_opens (
  day TEXT NOT NULL,
  env TEXT NOT NULL,
  page TEXT NOT NULL,
  opens INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, env, page)
);
