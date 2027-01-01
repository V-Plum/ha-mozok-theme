// Dialogs hang on <body>, where Home Assistant names Roboto directly. Settings and the profile give the header the colour
// of the sidebar; the one of the theme is kept here under another name.
const page = new CSSStyleSheet();
page.replaceSync(`${WHEN} { body { font-family: var(--ha-font-family-body); --mozok-header-background: var(--app-header-background-color); } }`);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, page];

// One component may appear in several parts.
const parts = [fields, sliders, switches, players, gauge, buttons, blocks, activity, alerts, menus, picker, dialogs, shell, header, touch, pressing, motion, alarms, breathing, glow, glowingMotion, graphs, energy, energyGlow, answering, devices, devicesMotion, opening];
if (window.mozokModule) {
  console.warn("Mozok theme: the module is loaded twice, only the first copy works. Remove one of them, or updates of the other will not show.");
} else {
  window.mozokModule = true;
  const sheets = new Map();  // component: its style sheets
  for (const [name, css] of parts.flatMap(Object.entries)) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`${WHEN} {${css}}`);
    sheets.set(name, [...(sheets.get(name) ?? []), sheet]);
  }
  // Lit gives these sheets to every new element of the class; the ones made before get them directly.
  const visit = (root, names) => root.querySelectorAll("*").forEach((el) => {
    if (!el.shadowRoot) return;
    if (names.has(el.localName)) {
      const has = el.shadowRoot.adoptedStyleSheets;
      const missing = names.get(el.localName).filter((sheet) => !has.includes(sheet));
      if (missing.length) el.shadowRoot.adoptedStyleSheets = [...has, ...missing];
    }
    visit(el.shadowRoot, names);
  });
  sheets.forEach((list, name) => customElements.whenDefined(name).then((component) => {
    component.elementStyles?.push(...list);
    visit(document, new Map([[name, list]]));
  }));
  // Home Assistant keeps pages it has left and shows them again. One made before this module was loaded is then out of
  // reach above, so look again after every change of page.
  let timers = [];
  const again = () => {
    timers.forEach(clearTimeout);
    timers = [50, 600].map((wait) => setTimeout(visit, wait, document, sheets));
  };
  window.addEventListener("location-changed", again);
  window.addEventListener("popstate", again);
}
