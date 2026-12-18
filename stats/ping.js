// Anonymous page-open counter (stats/worker.js). Sends only the page name.
// No cookies, no ids. Counts each page once per browser tab session, and
// skips browsers that ask not to be tracked (Global Privacy Control / DNT).
(function () {
  var me = document.currentScript;
  var url = me && me.dataset.stats;
  if (!url) return;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") return;
  // "/" for the home page, "/lucy" for /lucy/..., or the tag's data-page ("404").
  var first = location.pathname.split("/").filter(Boolean)[0];
  var page = me.dataset.page || (first ? "/" + first : "/").toLowerCase();
  var key = "mkhn_seen";
  var seen = [];
  try { seen = JSON.parse(sessionStorage.getItem(key) || "[]"); } catch (e) {}
  if (!Array.isArray(seen)) seen = [];
  if (seen.indexOf(page) >= 0) return;
  try { sessionStorage.setItem(key, JSON.stringify(seen.concat(page))); } catch (e) {}
  fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ page: page }),
    keepalive: true,
    credentials: "omit",
  }).catch(function () {});
})();
