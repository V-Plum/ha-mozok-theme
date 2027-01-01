// The large dialogs: adding a trigger, a condition, an action, an integration or a card. Both halves are the same kind of
// pane, 16 px from the edges like the search field above. The pane is opaque, so the titles that stay on top while the
// rows scroll take its colour instead of a band of their own.
const PANE = `
      background-color: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: var(--ha-border-radius-xl);
      --ha-color-border-neutral-quiet: var(--divider-color);
      --mozok-title-fill: var(--card-background-color);`;
// A chosen row: Home Assistant fills it from edge to edge. The text stays, only the fill moves away from the edges.
const CHOSEN = (rows) => `
    ${rows} { clip-path: inset(4px round 18px); --ha-list-item-focus-offset: -2px; }`;
const TREE = `
    wa-tree-item::part(item) {
      border: 4px solid transparent;
      border-radius: 22px;
      padding: 0 calc(var(--ha-space-3) - 4px);
      background-clip: padding-box;
      outline-offset: -6px;
    }`;
// Editors of a section, a card and a badge: the preview beside the form is a pane as well.
const PREVIEW = `
    .element-preview {
      border: 1px solid var(--divider-color);
      border-radius: 20px; /* follows the corner of the dialog */
      margin-inline: var(--ha-space-2);
    }
    .content .element-editor { padding-inline-start: var(--ha-space-2); }
    @media (min-width: 1000px) { .element-preview { margin-inline-start: 0; } }`;
const dialogs = {
  "hui-dialog-edit-section": PREVIEW,
  "hui-dialog-edit-card": PREVIEW,
  "hui-dialog-edit-badge": `${PREVIEW}
    .content .element-editor { margin-inline: 0; padding-inline: var(--ha-space-2); }
    @media (min-width: 1000px) { .content .element-editor { padding-inline-end: var(--ha-space-4); } }`,
  "add-automation-element-dialog": `
    .list-column, .content.column ha-automation-add-from-target {${PANE}
      margin-block: var(--ha-space-3) var(--ha-space-4);
      margin-inline: var(--ha-space-4) 0;
    }
    ha-bottom-sheet .list-column, ha-bottom-sheet .content.column ha-automation-add-from-target {
      margin: var(--ha-space-3) var(--ha-space-4);
    }
    ha-dialog .content:not(.column) ha-automation-add-items {${PANE}
      margin-block: var(--ha-space-3) var(--ha-space-4);
      margin-inline: var(--ha-space-3) var(--ha-space-4);
      overflow: hidden;
      min-height: 0;
    }
    /* "Blocks" has no list beside it */
    ha-dialog .content:not(.column) .list-column.hidden + ha-automation-add-items { margin-inline-start: var(--ha-space-4); }`,
  "ha-automation-add-items": `
    .items.blank:not(.error) { background-color: transparent; }
    .items.error { margin-block-start: var(--ha-space-3); }
    .items-title { background-color: var(--mozok-title-fill, var(--card-background-color)); }
    .selected-target { border-radius: var(--ha-border-radius-pill); padding-inline: var(--ha-space-1) var(--ha-space-3); }`,
  "ha-automation-row-targets": `
    .target { border-radius: var(--ha-border-radius-pill); padding-inline: var(--ha-space-1) var(--ha-space-3); }`,
  "ha-automation-trigger-references": `
    .trigger-reference { border-radius: 16px; padding-inline: var(--ha-space-3); }`,
  "ha-automation-add-groups": CHOSEN(".selected, .current"),
  "ha-automation-add-from-target": TREE + CHOSEN("ha-list-item-button.selected"),
  "ha-automation-add-search": `
    .sections { padding-inline: var(--ha-space-4); }
    .search-results, .empty-search {${PANE}
      margin: var(--ha-space-3) var(--ha-space-4) max(var(--safe-area-inset-bottom), var(--ha-space-4));
    }`,
  "dialog-add-integration": `
    .groups, .subcategories, .list.boxed, .empty-search {${PANE} }${TREE}${CHOSEN(".groups:not(.narrow) .selected")}
    .content:not(.single) > .pane + .items {${PANE}
      margin-block: 0 var(--ha-space-4);
      margin-inline: var(--ha-space-3) var(--ha-space-4);
      overflow: hidden;
    }`,
  // titles here scroll with the page, so they need no fill
  "hui-suggestion-picker": `
    :host { --mozok-title-fill: transparent; }`,
  "hui-badge-suggestion-picker": `
    :host { --mozok-title-fill: transparent; }`,
  // the list of entities beside the cards that suit them
  "hui-suggestion-entity-tree": `
    :host { --mozok-title-fill: transparent; }
    ha-combo-box-item { clip-path: inset(2px 4px round 18px); }
    .search-results { --mozok-chosen-shape: inset(2px 4px round 18px); }`,
  // the rows found by the search above are drawn in here
  "ha-list-virtualized": `
    [aria-current="true"] > ha-combo-box-item { clip-path: var(--mozok-chosen-shape, none); }`,
  // One of several: a round track with a round patch in it, as in Mozok.
  "ha-button-toggle-group": `
    wa-button-group::part(base) {
      gap: 2px;
      padding: 3px;
      border-radius: 20px;
      background-color: var(--mozok-field-fill);
      box-shadow: inset 0 0 0 1px var(--divider-color);
    }
    ha-button {
      --ha-button-height: 34px;
      --_button-start-start-radius: 17px;
      --_button-start-end-radius: 17px;
      --_button-end-start-radius: 17px;
      --_button-end-end-radius: 17px;
    }
    :host([size="s"]) ha-button { --ha-button-height: 26px; }
    /* on a phone the longer names take two lines */
    @media (max-width: 870px), (max-height: 500px) { :host([size="s"]) ha-button { --ha-button-height: 34px; } }
    ha-button[appearance="filled"] { --wa-color-fill-normal: transparent; --ha-color-fill-disabled-normal-resting: transparent; }`,
  // The tabs of a trace have a line of their own; the bar behind them is not needed.
  "ha-automation-trace": `
    ha-tab-group { background: none; border-bottom: none; }`,
  "ha-script-trace": `
    ha-tab-group { background: none; border-bottom: none; }`,
  "ha-trace-path-details": `
    ha-tab-group { background: none; border-block: none; }`,
};
