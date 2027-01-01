// Loads the module of the Mozok theme on every page, see "Installation" in the README.
// Browsers keep files from /local for a month. This asks the server first whether the module has changed, which renews the
// copy in the browser, so an update of the theme needs neither a restart nor a version number in configuration.yaml.
const url = "/local/mozok-theme.js";
fetch(url, { cache: "no-cache" })
  .then((response) => response.text())
  .catch(() => {})
  .then(() => import(url));
