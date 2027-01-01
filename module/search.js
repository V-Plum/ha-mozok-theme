// Lists with a search field: quick search, the choice of an entity. The title of the group stays on top while its rows
// scroll. It has no band of another colour: the rows end below it instead, only the scroll bar goes on beside it.
const picker = {
  "ha-section-title": `
    :host { background-color: var(--mozok-title-fill, var(--ha-color-fill-neutral-quiet-resting)); }`,
  "ha-picker-combo-box": `
    :host { --mozok-title-fill: transparent; --mozok-list-bar: 90deg; }
    :host(:dir(rtl)) { --mozok-list-bar: -90deg; }
    .list {
      --mozok-option-shape: inset(0 8px round 14px);
      --ha-list-item-active-background: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
    }
    .section-title { white-space: nowrap; overflow: hidden; }
    .section-title-wrapper:has(.show) + .list-wrapper .list {
      mask: linear-gradient(transparent 28px, #000 36px),
        linear-gradient(var(--mozok-list-bar), transparent calc(100% - 10px), #000 0);
      border-top-color: transparent;
    }
    .section-title-wrapper:has(.show) + .list-wrapper .fade-top { display: none; }`,
  // the fill of a row reaches from edge to edge, the text has a distance to them
  "ha-list-item-option": `
    :host([appearance="line"]) .base { clip-path: var(--mozok-option-shape, none); }`,
};
