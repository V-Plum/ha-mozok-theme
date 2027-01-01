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
      box-shadow: var(--mozok-field-ring, inset 0 0 0 1px var(--divider-color));
      transition: background-color 140ms, box-shadow 140ms;
    }
    :host([appearance="material"]) wa-input:not([disabled])::part(base) {
      background-color: var(--mozok-field-background, var(--mozok-field-fill));
    }
    :host([appearance="material"]) wa-input.no-label::part(base) { height: 40px; }
    :host([appearance="material"]) wa-input:not([disabled])::part(base):hover {
      background-color: var(--mozok-field-background, var(--mozok-field-fill-hover));
    }
    :host([appearance="material"]) wa-input::part(base)::after { display: none; }
    :host([appearance="material"]:focus-within) wa-input::part(base) {
      box-shadow: var(--mozok-field-focus-ring, inset 0 0 0 2px var(--primary-color));
    }
    :host([appearance="material"]) wa-input.invalid:not([disabled])::part(base) {
      box-shadow: inset 0 0 0 2px var(--error-color);
    }
    :host([appearance="material"]) wa-input::part(label) { padding-inline-start: calc(var(--start-slot-width, 0px) + 14px); padding-top: 16px; }
    :host([appearance="material"]) wa-input.label-raised::part(label),
    :host([appearance="material"][type="date"]) wa-input::part(label),
    :host([appearance="material"][type="color"]) wa-input::part(label),
    :host([appearance="material"]:focus-within) wa-input::part(label) { padding-top: 8px; }
    :host([appearance="material"]) wa-input::part(input) { min-width: 0; }`,
  "ha-picker-field": `
    .field {
      border-radius: var(--mozok-field-radius, 12px);
      box-shadow: var(--mozok-field-ring, inset 0 0 0 1px var(--divider-color));
      transition: background-color 140ms, box-shadow 140ms;
    }
    .field:not(.disabled) { background-color: var(--mozok-field-background, var(--mozok-field-fill)); }
    .field:not(.disabled):hover { background-color: var(--mozok-field-background, var(--mozok-field-fill-hover)); }
    .field::after { display: none; }
    .field:focus-within { box-shadow: var(--mozok-field-focus-ring, inset 0 0 0 2px var(--primary-color)); }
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
      background-color: var(--mozok-field-fill);
      box-shadow: inset 0 0 0 1px var(--divider-color);
    }
    .time-input-wrap:focus-within { box-shadow: inset 0 0 0 2px var(--primary-color); }
    ha-input, ha-select {
      --mozok-field-radius: 0;
      --mozok-field-background: transparent;
      --mozok-field-ring: none;
      --mozok-field-focus-ring: none;
    }
    ha-input { height: 48px; width: 46px; }
    ha-select { margin-inline-end: 0; }
    .time-separator, .sign, .sign-divider, ha-icon-button { height: 48px; border-bottom: none; background-color: transparent; }`,
  "hui-input-datetime-entity-row": `
    div.both { min-width: 0; }
    div.both ha-date-input { flex: 1 1 0; min-width: 0; }
    div.both ha-time-input { flex: none; }`,
};

// The filled part of a slider is as round as the slider itself, Home Assistant keeps it at 8 px. The handle is a dot in
// the centre of that round end instead of a line: size and margins add up to the thickness, so at zero a circle remains.
// In the big sliders of dialogs the dot sits nearer to the end: a full circle there would look like 40 % at zero.
const sliders = {
  "ha-control-slider": `
    .slider .slider-track-bar { --slider-track-bar-border-radius: var(--control-slider-border-radius); }
    .container:has(.slider-track-bar) {
      --handle-size: min(0.4 * var(--control-slider-thickness), 24px);
      --handle-margin: min((var(--control-slider-thickness) - var(--handle-size)) / 2, 18px);
    }
    .container .tooltip.show-handle { --slider-tooltip-offset: calc(0.5 * (2 * var(--handle-margin) + var(--handle-size))); }
    .slider .slider-track-bar::after {
      width: var(--handle-size) !important;
      height: var(--handle-size) !important;
    }
    .slider .slider-track-cursor { border-radius: var(--control-slider-border-radius); }`,
};

// Round ends of the scale. Every stroke has a butt end set in place, hence !important. The last level ends with a tiny
// stroke of its own, so only that one is rounded and the borders between the levels stay straight.
const gauge = {
  "ha-gauge": `
    .gauge { overflow: visible; }
    .levels-base, .levels-base + .level, .level:has(+ .needle), .level:has(+ .value), .value { stroke-linecap: round !important; }
    /* that tiny stroke is round on both sides: cut the inner one, or the last level would look longer than it is */
    .level + .level:has(+ .needle) { clip-path: inset(0 -7px -7px -7px) fill-box; }`,
};

// Home Assistant gives the button card no side margins: a long name touches the edges. Two lines at most, the icon gives way.
const buttons = {
  "hui-button-card": `
    ha-card > span { box-sizing: border-box; max-width: 100%; padding-inline: 12px; flex: none; }
    ha-card > span:not(.state) {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      overflow-wrap: break-word;
      line-height: 1.35;
    }
    ha-state-icon { min-height: 0; }`,
  // The row of buttons in the entities card. Without a name Home Assistant still keeps the place for it, so the icon
  // is off centre; such a button becomes a circle.
  "hui-buttons-base": `
    ha-assist-chip {
      --mozok-button-row: 1;
      --ha-button-height: 40px;
      --ha-chip-icon-size: 22px;
      --ha-assist-chip-container-shape: var(--ha-border-radius-pill);
    }
    state-badge { line-height: 0; }`,
  "ha-assist-chip": `
    @container style(--mozok-button-row: 1) {
      :host([has-icon]) .primary:has(> .label > slot) { flex: none; width: var(--ha-button-height); padding: 0; gap: 0; }
      .label:has(> slot) { display: none; }
    }`,
};

// Blocks inside cards have the radius of fields, Home Assistant keeps them at 4 px.
const blocks = {
  "ha-alert": `
    .issue-type { padding: var(--ha-alert-padding, 10px 12px); }
    .issue-type::after { border-radius: calc(var(--ha-border-radius-sm, 4px) * 3); }`,
  "ha-markdown": `
    pre { border-radius: 12px; }
    code { border-radius: 6px; }`,
};

// Activity: rows keep a distance to the edges of the card, text stays where it was. The date that stays on top has
// no band of another colour behind it: the list fades out under it instead.
const activity = {
  "hui-logbook-card": `
    ha-logbook { margin-inline: 8px; --logbook-horizontal-padding: 8px; }`,
  "ha-more-info-logbook": `
    ha-logbook { margin-inline: 8px; --logbook-horizontal-padding: calc(var(--ha-space-6) - 8px); }`,
  "ha-logbook-entry": `
    .entry { border-radius: 12px; }`,
  "ha-logbook-renderer": `
    .floating-date { padding-top: var(--ha-space-2); background-color: transparent; }
    .floating-date ~ lit-virtualizer { mask-image: linear-gradient(transparent 38px, #000 44px); }`,
};

// Dialogs hang on <body>, where Home Assistant names Roboto directly.
const page = new CSSStyleSheet();
page.replaceSync(`${WHEN} { body { font-family: var(--ha-font-family-body); } }`);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, page];

for (const [name, css] of Object.entries({ ...fields, ...sliders, ...gauge, ...buttons, ...blocks, ...activity })) {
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
