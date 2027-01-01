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
