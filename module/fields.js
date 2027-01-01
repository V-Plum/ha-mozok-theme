// two chevrons in a grey that can be seen on light and dark fields
const ARROWS = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 24" fill="none" stroke="#7d8796" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9 8 5.5 11.5 9M4.5 15 8 18.5 11.5 15"/></svg>')}")`;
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
    :host([appearance="material"]) wa-input.no-label::part(base) { height: var(--mozok-field-bare-height, 40px); }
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
    :host([appearance="material"]) wa-input::part(input) { min-width: 0; }
    wa-input { position: relative; }
    wa-input::after {
      content: var(--mozok-colon, none);
      position: absolute;
      inset-inline-end: -2px;
      top: calc(6px - 0.04em);
      line-height: 48px;
      transform: translateX(50%);
      color: var(--secondary-text-color);
      pointer-events: none;
    }
    wa-input.no-label::after { top: -0.04em; }
    :host([appearance="material"]) wa-input::part(end) { margin-inline-start: var(--mozok-field-end-gap, 8px); }`,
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
  // The arrows of a number field and the swatch of a colour field come from the browser: its own background, sharp corners.
  "wa-input": `
    @media (hover: hover) {  /* phones have no arrows */
      input[type="number"]::-webkit-inner-spin-button {
        appearance: none;
        width: 16px;
        height: 24px;
        margin-inline-start: 4px;
        cursor: pointer;
        opacity: 0;
        background: ${ARROWS} center / 16px 24px no-repeat;
      }
      input[type="number"]:enabled:read-write:is(:hover, :focus)::-webkit-inner-spin-button { opacity: 1; }
    }
    input[type="color"]::-webkit-color-swatch-wrapper { padding: 4px 0 2px; }
    input[type="color"]::-webkit-color-swatch { border: 0; border-radius: 6px; }
    input[type="color"]::-moz-color-swatch { border: 0; border-radius: 6px; }`,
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
      --mozok-field-end-gap: 0px;
      --mozok-field-bare-height: 48px;
    }
    ha-input { height: 48px; width: 46px; }
    ha-select { margin-inline-end: 0; }
    .time-separator, .sign, .sign-divider, ha-icon-button { height: 48px; border-bottom: none; background-color: transparent; }
    /* The colon belongs to the digits. Only the field knows how high they stand, so it draws the colon. */
    .time-separator { font-size: 0; }
    ha-input:has(+ .time-separator) { --mozok-colon: ":"; }`,
  // the lines between the numbers, the buttons and the code
  "ha-code-editor": `
    :host(.hasToolbar:not(.error-state)) .cm-editor:not(.cm-focused) .cm-content { border-top-color: var(--divider-color); }
    :host(:not(.error-state)) .cm-editor:not(.cm-focused) .cm-gutters { border-right-color: var(--divider-color) !important; }`,
  "ha-labels-picker": `
    ha-chip-set {
      border: none;
      border-radius: 12px;
      background-color: var(--mozok-field-fill);
      box-shadow: inset 0 0 0 1px var(--divider-color);
    }`,
  // Home Assistant leaves room for a hint below every field, in a row that pushes the field off the middle.
  "hui-entities-card": `
    #states { --ha-input-padding-bottom: 0px; }
    /* the title is cut at its edge, and a last letter such as "ї" reaches beyond it */
    .card-header .name { padding-inline-end: 0.15em; }`,
  "hui-input-datetime-entity-row": `
    div.both { min-width: 0; }
    div.both ha-date-input { flex: 1 1 0; min-width: 0; }
    div.both ha-time-input { flex: none; }
    /* a date alone: as wide as the date, the rest belongs to the name */
    div:not(.both) ha-date-input { display: block; width: 10em; }`,
  "hui-date-entity-row": `
    ha-date-input { width: 10em; max-width: none; flex: none; }`,
};
