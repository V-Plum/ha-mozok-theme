// Dialogs hang on <body>, where Home Assistant names Roboto directly. Settings and the profile give the header the colour
// of the sidebar; the one of the theme is kept here under another name.
const page = new CSSStyleSheet();
page.replaceSync(`${WHEN} { body { font-family: var(--ha-font-family-body); --mozok-header-background: var(--app-header-background-color); } }`);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, page];

// One component may appear in several parts.
const parts = [fields, sliders, switches, players, gauge, buttons, blocks, activity, alerts, menus, shell, header, touch, pressing, motion, alarms, breathing];
for (const [name, css] of parts.flatMap(Object.entries)) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`${WHEN} {${css}}`);
  customElements.whenDefined(name).then((component) => {
    // Lit gives these sheets to every new element of the class; the ones already on the page get it directly.
    component.elementStyles?.push(sheet);
    const visit = (root) => root.querySelectorAll("*").forEach((el) => {
      if (!el.shadowRoot) return;
      if (el.localName === name && !el.shadowRoot.adoptedStyleSheets.includes(sheet)) {
        el.shadowRoot.adoptedStyleSheets = [...el.shadowRoot.adoptedStyleSheets, sheet];
      }
      visit(el.shadowRoot);
    });
    visit(document);
  });
}
