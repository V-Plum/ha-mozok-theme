// Names for contract.test.mjs that cannot be read out of the styles of the module.
// .class or #id, [attribute], <element>, --variable, method()

// What module/*.js reads or replaces from code.
export const CODE = {
  "ha-chart-base": ["_createTheme()", "_getSeries()"],
  "ha-control-slider": ["percentageToValue()", ".container"],
  "ha-gauge": ["_sortedLevels()", ".level"],
  "hui-tile-card": ["_config()"],
  "hui-entity-card": ["_config()", ".value"],
  "hui-sensor-entity-row": ["_config()", "<hui-generic-entity-row>"],
  "hui-generic-entity-row": [".state"],
  "state-display": ["stateObj()"],
};
// Web Awesome is a package of its own, its components are not in the source of the frontend.
export const OUTSIDE = /^wa-/;
export const INHERITED = {  // names that come from there into components of Home Assistant: not checked
  "ha-button-toggle-group": ["[appearance]"],
  "ha-dropdown-item": [".selected", ".details"],
  "ha-tab-group": [".tab-group-has-scroll-controls", ".nav-container", ".nav", ".scroll-button-start", ".scroll-button-end"],
  "hui-root": ["[style]"],  // not a name of anyone
};
// Names another component of Home Assistant brings in: they have to exist, but anywhere. --ha-* and --wa-* always may.
export const ELSEWHERE = {
  "ha-list-virtualized": ["[aria-current]", "<ha-combo-box-item>"],
  "hui-energy-distribution-card": ["[data-path]"],
  "hui-logbook-card": ["--logbook-horizontal-padding"],
  "hui-root": ["--view-background"],
};
export const KNOWN_EARLY = {
  "dialog-add-integration": [".groups", ".pane", "<wa-tree-item>"],  // HMT-41
};
