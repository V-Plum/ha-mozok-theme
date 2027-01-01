// Menus and lists: lighter than what lies below them. The row under the pointer and the chosen one are rounded patches,
// grey and soft accent, and the text stays easy to read.
const MENU = `
      --wa-color-surface-raised: var(--mozok-menu-background);
      --wa-color-surface-border: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
      --wa-color-neutral-fill-normal: color-mix(in srgb, var(--primary-text-color) 11%, transparent);
      --wa-border-radius-m: 16px;
      --wa-border-radius-s: 12px;`;
const ROW_BOX = `
    ha-list-item-button { --mozok-row-inset: 0px; --mozok-row-radius: var(--ha-border-radius-lg); }`;
const menus = {
  "ha-dropdown": `
    :host {${MENU} }
    #menu { scrollbar-width: thin; scrollbar-color: var(--scrollbar-thumb-color) transparent; }`,
  "ha-dropdown-item": `
    :host {${MENU} }
    :host([selected]) { color: var(--primary-text-color); }
    :host([selected]) { background-color: color-mix(in srgb, var(--primary-color) 24%, transparent); }
    :host([selected]:hover) { background-color: color-mix(in srgb, var(--primary-color) 32%, transparent); }
    /* some menus mark the chosen row with a class from outside */
    :host(.selected) { color: var(--primary-text-color) !important; }
    :host([selected]) #details, :host(.selected) #details { color: var(--primary-text-color); }
    #icon ::slotted(*) { color: var(--secondary-text-color); }
    :host([selected]) #icon ::slotted(*) { color: var(--primary-color); }`,
  // Rows of settings lists run from edge to edge. Only the highlight moves away from the edges, the text stays.
  "ha-list-item-button": `
    :host { --ha-list-item-focus-radius: var(--mozok-row-radius, 18px); }
    ha-ripple, .control::before { inset: var(--mozok-row-inset, 4px); border-radius: var(--mozok-row-radius, 18px); }`,
  // rows that are rounded boxes themselves
  "ha-domain-integrations": ROW_BOX,
  "ha-automation-add-items": ROW_BOX,
  "hui-map-overview": ROW_BOX,
  "ha-list-item-option": `
    :host([appearance="line"]) .base { border-radius: 12px; }
    :host([appearance="line"][selected]:not([disabled])) { color: var(--primary-text-color); }`,
};
