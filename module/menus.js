// Menus and lists: lighter than what lies below them. The row under the pointer and the chosen one are rounded patches,
// grey and soft accent, and the text stays easy to read.
const MENU = `
      --wa-color-surface-raised: var(--mozok-menu-background);
      --wa-color-surface-border: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
      --wa-color-neutral-fill-normal: color-mix(in srgb, var(--primary-text-color) 11%, transparent);
      --wa-border-radius-m: 16px;
      --wa-border-radius-s: 12px;`;
// Rows of settings lists run from edge to edge. Only the highlight moves away from the edges: the text stays, and the
// whole row still takes the click. The focus mark is a layer of its own, as the row itself cannot be smaller.
// "kind" limits all this to one sort of the component.
const row = (kind = "") => `
    :host { --ha-list-item-focus-radius: var(--mozok-row-radius, 18px); }
    :host(${kind || "*"}) ha-ripple { inset: var(--mozok-row-inset, 4px); border-radius: var(--mozok-row-radius, 18px); }
    :host(${kind}:focus-visible) .base, :host(${kind}[active]:not([disabled])) .base {
      background-color: transparent;
      outline-color: transparent;
      animation: none;
    }
    :host(${kind}:focus-visible) .base::before, :host(${kind}[active]:not([disabled])) .base::before {
      content: "";
      position: absolute;
      inset: var(--mozok-row-inset, 4px);
      border-radius: var(--mozok-row-radius, 18px);
      background-color: var(--ha-list-item-focus-background);
      z-index: -2;
      pointer-events: none;
    }
    :host(${kind}[active]:not([disabled])) .base::before {
      background-color: var(--ha-list-item-active-background, var(--ha-list-item-focus-background));
    }
    :host(${kind}:focus-visible) .base::before {
      outline: var(--ha-list-item-focus-width) solid var(--ha-color-focus);
      outline-offset: var(--ha-list-item-focus-offset);
    }
    /* rows without padding at the sides: the text begins right at the edge */
    @container style(--ha-row-item-padding-inline: 0) {
      ha-ripple, :host .base::before { inset-inline: 0 !important; border-radius: 12px !important; }
    }`;
const ROW = row();
const ROW_BOX = `ha-list-item-button { --mozok-row-inset: 0px; --mozok-row-radius: var(--ha-border-radius-lg); }`;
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
  "ha-list-item-button": ROW,
  // these two extend it, and every class has style sheets of its own
  "ha-media-player-browse-list-item": ROW,
  "ha-integration-list-item": `${ROW}
    :host([card]) { --mozok-row-inset: 0px; --mozok-row-radius: var(--ha-border-radius-lg); }`,
  // rows that are rounded boxes themselves
  "ha-domain-integrations": `
    :host([boxed]) ${ROW_BOX}`,
  "ha-automation-add-items": ROW_BOX,
  // the chosen row is filled from edge to edge, so the highlight is as well
  "ha-automation-add-from-target": `
    ha-list-item-button.selected { --mozok-row-inset: 0px; --mozok-row-radius: 0px; }`,
  "ha-items-display-editor": `
    ha-list-item-button.drag-selected { --mozok-row-inset: 0px; }`,
  "ha-panel-todo": `
    ha-list-item-button.selected { --mozok-row-inset: 0px; }`,
  // Home Assistant fills these rows under the pointer as well
  "ha-target-picker-item-row": `
    .replaceable:hover { background-color: transparent; }
    .error.replaceable:hover { background-color: var(--ha-color-fill-warning-quiet-resting); }`,
  // the header of a group that can be folded, after a click on it
  "ha-expansion-panel": `
    .top.focused { position: relative; isolation: isolate; background: none; }
    .top.focused::before {
      content: "";
      position: absolute;
      inset: 4px;
      z-index: -1;
      border-radius: 18px;
      background: var(--input-fill-color);
      pointer-events: none;
    }
    /* headers without padding at the sides */
    @container style(--expansion-panel-summary-padding: 0) or style(--expansion-panel-summary-padding: 0px) {
      .top.focused::before { inset: 4px 0; border-radius: 12px; }
    }`,
  // the tabs above the list are pills like every other choice of one in several
  "hui-map-overview": `${ROW_BOX}
    .tabs, .tabs .pill, .tabs button { border-radius: var(--ha-border-radius-pill); }`,
  "ha-list-item-option": `
    :host([appearance="line"]) .base { border-radius: 12px; }
    :host([appearance="line"][selected]:not([disabled])) { color: var(--primary-text-color); }
    /* rows with a check box, such as the filters of the history */
    :host([appearance="checkbox"]) .base { isolation: isolate; }${row('[appearance="checkbox"]')}`,
};
