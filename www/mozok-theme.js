/* Mozok theme, optional module: what theme variables alone cannot do.
 *
 * Adds style sheets to Home Assistant's own components. Every rule sits in a style query on --mozok-module, which
 * only the Mozok themes set, so other themes are not affected. In a browser without style queries nothing changes.
 */
const WHEN = "@container style(--mozok-module: 1)";

// Fields as in Mozok: a quiet surface with a hairline, radius 12, no line below.
const fields = {
  "ha-input": `
    :host { min-width: 0; }
    :host([appearance="material"]) wa-input::part(base) {
      height: 48px;
      padding: 0 14px;
      border-radius: var(--mozok-field-radius, 12px);
      background-color: var(--mozok-field-background, var(--ha-color-form-background));
      box-shadow: var(--mozok-field-ring, inset 0 0 0 1px var(--divider-color));
      transition: background-color 140ms, box-shadow 140ms;
    }
    :host([appearance="material"]) wa-input.no-label::part(base) { height: 40px; }
    :host([appearance="material"]) wa-input::part(base):hover {
      background-color: var(--mozok-field-background, var(--ha-color-form-background-hover));
    }
    :host([appearance="material"]) wa-input::part(base)::after { display: none; }
    :host([appearance="material"]:focus-within) wa-input::part(base) { box-shadow: inset 0 0 0 2px var(--primary-color); }
    :host([appearance="material"]) wa-input.invalid:not([disabled])::part(base) {
      box-shadow: inset 0 0 0 2px var(--error-color);
    }
    :host([appearance="material"]) wa-input::part(label) { padding-inline-start: calc(var(--start-slot-width, 0px) + 14px); padding-top: 16px; }
    :host([appearance="material"]) wa-input.label-raised::part(label),
    :host([appearance="material"]:focus-within) wa-input::part(label) { padding-top: 8px; }
    :host([appearance="material"]) wa-input::part(input) { min-width: 0; }`,
  "ha-picker-field": `
    .field {
      border-radius: 12px;
      box-shadow: inset 0 0 0 1px var(--divider-color);
      transition: background-color 140ms, box-shadow 140ms;
    }
    .field:hover { background-color: var(--ha-color-form-background-hover); }
    .field::after { display: none; }
    .field:focus-within { box-shadow: inset 0 0 0 2px var(--primary-color); }
    :host([invalid]) .field { box-shadow: inset 0 0 0 2px var(--error-color); }
    ha-combo-box-item {
      --ha-combo-box-item-min-height: 48px;
      --ha-combo-box-item-two-line-min-height: 48px;
      --ha-combo-box-item-padding-inline-start: 14px;
    }`,
  "ha-base-time-input": `
    .time-input-wrap {
      border-radius: 12px;
      padding-right: 0;
      background-color: var(--ha-color-form-background);
      box-shadow: inset 0 0 0 1px var(--divider-color);
    }
    .time-input-wrap:focus-within { box-shadow: inset 0 0 0 2px var(--primary-color); }
    ha-input {
      height: 48px;
      width: 46px;
      --mozok-field-radius: 0;
      --mozok-field-background: transparent;
      --mozok-field-ring: none;
    }
    .time-separator, .sign, .sign-divider, ha-icon-button { height: 48px; border-bottom: none; background-color: transparent; }`,
  "hui-input-datetime-entity-row": `
    div.both { min-width: 0; }
    div.both ha-date-input { flex: 1 1 0; min-width: 0; }
    div.both ha-time-input { flex: none; }`,
};

// Dialogs hang on <body>, where Home Assistant names Roboto directly.
const page = new CSSStyleSheet();
page.replaceSync(`${WHEN} { body { font-family: var(--ha-font-family-body); } }`);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, page];

for (const [name, css] of Object.entries(fields)) {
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
