// Links: the underline is faint at rest and bright under the pointer. Home Assistant has no hover for them at all.
const link = `
    a {
      text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
      text-underline-offset: 3px;
      border-radius: 6px;
      transition: text-decoration-color 140ms;
    }
    a:hover { text-decoration-color: currentColor; }
    a:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; text-decoration-color: currentColor; }`;

// Blocks inside cards have the radius of fields, Home Assistant keeps them at 4 px.
const blocks = {
  // every mark of the dial is a square as large as the clock, turned: their empty corners widen the page on a phone
  "hui-clock-card-analog": `
    .dial { overflow: clip; }`,
  "ha-alert": `
    .issue-type { padding: var(--ha-alert-padding, 10px 12px); }
    .issue-type::after { border-radius: calc(var(--ha-border-radius-sm, 4px) * 3); }`,
  // Maps outside cards: the dialog of a person, the choice of a place.
  "more-info-person": `
    ha-map { border-radius: 16px; overflow: hidden; }`,
  // The dialog keeps room for a scroll bar at one side even without one, so its content is off centre. The reason is a
  // steady width; this keeps it too, but the bar takes its room from the padding.
  "ha-more-info-dialog": `
    .content-wrapper { container-type: inline-size; }
    .content { scrollbar-gutter: auto; overflow-x: hidden; }
    .content > * { box-sizing: border-box; width: 100cqi; }
    /* these two reach the edges */
    .content > ha-more-info-add-to, ha-adaptive-dialog.camera .content > * { width: auto; }`,
  "ha-selector-location": `
    ha-locations-editor { display: block; border-radius: 16px; overflow: hidden; }`,
  // Lies over the text of its row: the soft accent needs something opaque below.
  "ha-automation-row-event-chip": `
    button, div { background: linear-gradient(var(--background-color) 0 0), var(--card-background-color); }
    button:hover { background: linear-gradient(var(--background-color-hover) 0 0), var(--card-background-color); }`,
  "ha-markdown": `
    pre { border-radius: 12px; }
    code { border-radius: 6px; }${link}`,
  "hui-weblink-row": `${link}
    ha-icon { transition: color 140ms; }
    a:hover ha-icon { color: var(--primary-color); }`,
};

// Activity: rows keep a distance to the edges of the card, text stays where it was. The date that stays on top has
// no band of another colour behind it: the list ends under it instead.
const activity = {
  "hui-logbook-card": `
    ha-logbook { margin-inline: 8px; --logbook-horizontal-padding: 8px; }`,
  "ha-more-info-logbook": `
    ha-logbook { margin-inline: 8px; --logbook-horizontal-padding: calc(var(--ha-space-6) - 8px); }`,
  "ha-logbook-entry": `
    .entry { border-radius: 12px; }`,
  "ha-logbook-renderer": `
    .floating-date { padding-top: var(--ha-space-2); background-color: transparent; }
    .floating-date ~ lit-virtualizer { mask-image: linear-gradient(transparent 37px, #000 39px); }
    .date { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }`,
};

// Alerting cards are tinted with up to 30 % of their colour, muted text would be too weak there.
const alerts = {
  "hui-alert-card": `
    ha-card { --ha-tile-info-secondary-color: var(--primary-text-color); }`,
  "hui-home-summary-card": `
    ha-card.alert { --ha-tile-info-secondary-color: var(--primary-text-color); }`,
};
