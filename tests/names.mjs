// Names for contract.test.mjs that cannot be read out of the styles of the module.
// .class or #id, [attribute], "value of an attribute", <element>, element::part, --variable, method() or property()

// What module/*.js reads or replaces from code.
export const CODE = {
  "ha-chart-base": ["_createTheme()", "_getSeries()", "willUpdate()"],
  "ha-control-slider": ["percentageToValue()", ".container"],
  "ha-gauge": ["_sortedLevels()", "value()", "min()", "max()", ".level"],
  "hui-tile-card": ["_config()", "hass()"],
  "hui-entity-card": ["_config()", "hass()", ".value"],
  "hui-sensor-entity-row": ["_config()", "hass()", "<hui-generic-entity-row>"],
  "hui-generic-entity-row": [".state"],
  "state-display": ["stateObj()"],
};
// Web Awesome is a package of its own, its components are not in the source of the frontend.
export const OUTSIDE = /^wa-/;
export const INHERITED = {  // names that come from there into components of Home Assistant: not checked
  "ha-button-toggle-group": ["[appearance]"],
  "ha-dropdown-item": [".selected", ".details"],
  "ha-tab-group": [".tab-group-has-scroll-controls", ".nav-container", ".nav", ".scroll-button-start", ".scroll-button-end"],
  "hui-root": ["[style]", "ha-tab-group::scroll-button"],
};
// Names another component of Home Assistant brings in: they have to exist, but anywhere. --ha-* and --wa-* always may.
export const ELSEWHERE = {
  "ha-list-virtualized": ["[aria-current]", "<ha-combo-box-item>"],
  "hui-energy-distribution-card": ["[data-path]"],
  "hui-logbook-card": ["--logbook-horizontal-padding"],
  "hui-root": ["--view-background"],
};
export const KNOWN_EARLY = {
  // HMT-41
  "dialog-add-integration": [".groups", ".narrow", ".pane", "<wa-tree-item>"],
  "hui-sensor-entity-row": ["hass()"],
};
