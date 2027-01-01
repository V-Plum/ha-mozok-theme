// The sidebar is a pane of glass that floats over the page, the current page a round mark in the accent colour. Every
// layout reads the width of the sidebar from one variable, so the distance to the edges is added there.
const shell = {
  "home-assistant-main": `
    :host(:not([modal])) { --ha-sidebar-width: calc(64px + var(--safe-area-inset-left, 0px)); }
    :host([expanded]:not([modal])) { --ha-sidebar-width: calc(264px + var(--safe-area-inset-left, 0px)); }`,
  "ha-drawer": `
    .sidebar-shell { padding: 8px 0; padding-inline-start: 8px; border: none; }
    wa-drawer::part(dialog) { border-start-end-radius: 28px; border-end-end-radius: 28px; }`,
  "ha-sidebar": `
    :host(:not([narrow])) {
      border-radius: 28px;
      /* Denser than a card and without blur: the browser repaints only a part of the blur when a card next to it moves,
         which leaves a stripe. Only a fixed background picture ever lies below. */
      background: color-mix(in srgb, var(--card-background-color) 60%, var(--ha-card-background));
      box-shadow: var(--ha-card-box-shadow), inset 0 0 0 1px var(--divider-color);
    }
    /* the name stays level with the title of the page */
    :host(:not([narrow])) .menu { height: calc(var(--header-height) - 8px + var(--safe-area-inset-top, 0px)); }
    .menu { border-bottom-color: transparent; background-color: transparent; }
    ha-list-item-button, ha-list-item-button.selected::before { border-radius: var(--ha-border-radius-pill); }
    ha-list-item-button { --mozok-row-inset: 0px; --mozok-row-radius: var(--ha-border-radius-pill); }
    ha-list-item-button.selected { box-shadow: 0 6px 18px color-mix(in srgb, var(--primary-color) 28%, transparent); }
    ha-list-item-button.selected::before { background-color: var(--primary-color); opacity: 1; }
    ha-list-item-button.selected::part(headline),
    ha-list-item-button.selected ha-icon[slot="start"],
    ha-list-item-button.selected ha-svg-icon[slot="start"] { color: var(--text-primary-color); }
    ha-list-item-button.selected .badge { background-color: var(--text-primary-color); color: var(--primary-color); }`,
};
