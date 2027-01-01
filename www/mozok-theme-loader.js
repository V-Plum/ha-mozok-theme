// Loads the module of the Mozok theme on every page, see "Installation" in the README.
// Browsers and the service worker of Home Assistant keep files from /local for long. A HEAD request goes past both, and
// its answer becomes a part of the address: a new version of the module is loaded at once, an old one comes from the cache.
const url = "/local/mozok-theme.js";
fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout?.(3000) })
  .then((answer) => (answer.ok && (answer.headers.get("etag") || answer.headers.get("last-modified"))) || "")
  .catch(() => "")
  .then((version) => import(version ? `${url}?v=${encodeURIComponent(version)}` : url))
  .catch((error) => console.error("Mozok theme: the module was not loaded", error));
