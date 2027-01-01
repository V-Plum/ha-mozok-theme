// The header is part of the page, not a bar on it: no fill and no line while the page is at the top. Home Assistant fills
// it with the colour of the sidebar on settings pages, which ends in a square corner next to the round pane.
const LINE = `
      content: "";
      position: absolute;
      inset: auto 0 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--divider-color) 48px calc(100% - 48px), transparent);
      pointer-events: none;`;
// These pages scroll below the header. Once something is cut off there, a soft line says so.
const SUBPAGE = `
    .toolbar { position: relative; background-color: transparent; }
    @supports (animation-timeline: scroll()) and (timeline-scope: --mozok-page) {
      :host { timeline-scope: --mozok-page; }
      .toolbar, .toolbar-content { border-bottom-color: transparent; }
      .content { scroll-timeline: --mozok-page block; }
      .toolbar::after {${LINE}
        opacity: 0;
        animation: mozok-line linear both;
        animation-timeline: --mozok-page;
        animation-range: 0 16px;
      }
      @keyframes mozok-line { to { opacity: 1; } }
    }`;
const BAR = `
    .top-app-bar { background-color: var(--mozok-bar-fill, transparent); }
    .top-app-bar .row, .top-app-bar .sub-row { border-bottom-color: transparent; }
    .top-app-bar.scrolled:not(.pane-header) { box-shadow: none; }
    .top-app-bar:not(.pane-header)::after {${LINE}
      opacity: 0;
      transition: opacity 180ms ease;
    }
    .top-app-bar.scrolled:not(.pane-header)::after { opacity: 1; }`;
// A search field that stays in place while the page scrolls under it: glass, but only once something is under it.
const SEARCH = (bar, field = bar) => `
    ${field} { background: transparent; border-bottom-color: transparent; }
    ${bar}::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      background-color: var(--mozok-header-background);
      backdrop-filter: var(--app-header-backdrop-filter, blur(32px));
      border-bottom: 1px solid var(--divider-color);
      pointer-events: none;
    }
    @supports (animation-timeline: scroll()) {
      ${bar}::before {
        opacity: 0; /* also when the page is too short to scroll */
        animation: mozok-glass linear both;
        animation-timeline: scroll();
        animation-range: 0 16px;
      }
      @keyframes mozok-glass { to { opacity: 1; } }
    }`;
const header = {
  "ha-config-integrations-dashboard": SEARCH(".search"),
  "ha-config-apps-available": SEARCH(".search", ".search ha-input-search"),
  "ha-config-apps-installed": SEARCH(".search"),
  "ha-config-logs": SEARCH(".toolbar"),
  "hass-tabs-subpage-data-table": `
    :host { --ha-panel-toolbar-background: transparent; }
    .table-header { border-bottom-color: transparent; }`,
  "ha-top-app-bar-fixed": BAR,
  // the YAML editor has a colour of its own, with white text on it
  "hui-editor": `
    :host { --mozok-bar-fill: var(--app-header-edit-background-color, #455a64); }`,
  "ha-two-pane-top-app-bar-fixed": `${BAR}
    #title { border-inline-end-color: transparent; }
    .scrolled .shadow-container { box-shadow: 0 1px 0 var(--divider-color); }`,
  "hass-subpage": SUBPAGE,
  "hass-tabs-subpage": SUBPAGE,
  // Tabs that do not fit fade out before the arrow, no wider than the space at the sides of a tab: the chosen one stops
  // right at the edge. Dashboards put the arrow on top of the tabs with a fill that shows on the glass as a dark box.
  "ha-tab-group": `
    .tab-group-has-scroll-controls .nav-container { padding-inline: 1.5em !important; }
    .tab-group-top .nav { mask: linear-gradient(90deg, transparent var(--mozok-fade-left, -16px), #000 calc(var(--mozok-fade-left, -16px) + 16px)
      calc(100% - var(--mozok-fade-right, -16px) - 16px), transparent calc(100% - var(--mozok-fade-right, -16px))); }
    .nav-container:dir(ltr):has(.scroll-button-start), .nav-container:dir(rtl):has(.scroll-button-end) { --mozok-fade-left: 0px; }
    .nav-container:dir(ltr):has(.scroll-button-end), .nav-container:dir(rtl):has(.scroll-button-start) { --mozok-fade-right: 0px; }`,
  // Dashboards scroll under the header: there it turns into glass that fades out at its edges.
  "hui-root": `
    /* nothing in a view may make the page wider than the phone; "clip" makes no scroll box, so fixed bars stay */
    hui-view-container { overflow-x: clip; }
    ha-tab-group::part(scroll-button), .edit-mode ha-tab-group::part(scroll-button) { background: none; }
    .header { background-color: transparent; backdrop-filter: none; }
    .toolbar { border-bottom-color: transparent; }
    :host([scrolled]) .header { box-shadow: none; }
    div:not(.edit-mode) > .header::before {
      content: "";
      position: absolute;
      inset: 0 0 -20px;
      z-index: -1;
      background-color: var(--app-header-background-color);
      backdrop-filter: var(--app-header-backdrop-filter, none);
      mask: linear-gradient(#000 calc(100% - 28px), transparent), linear-gradient(var(--mozok-start, 90deg), transparent, #000 12px);
      mask-composite: intersect;
      opacity: 0;
      transition: opacity 180ms ease;
      pointer-events: none;
    }
    :host(:dir(rtl)) { --mozok-start: -90deg; }
    div.narrow > .header::before { mask: linear-gradient(#000 calc(100% - 28px), transparent); }
    /* a view with a background of its own, such as a photo, lies under the header from the start */
    :host([scrolled]) div:not(.edit-mode) > .header::before,
    div:not(.edit-mode):has(hui-view-background[style*="--view-background:"]) > .header::before { opacity: 1; }`,
};
