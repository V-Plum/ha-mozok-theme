// Movement. All of it is left out when the system asks for reduced motion.
const EASE = "cubic-bezier(0.2, 0, 0, 1)";  // as in Mozok

// A spring that comes to rest: the smaller the damping, the further it swings past the end (0.75: 3 %, 0.6: 9 %).
const spring = (damping) => {
  const rate = 6 / damping, wave = rate * Math.sqrt(1 - damping ** 2);
  const at = (t) => 1 - Math.exp(-6 * t) * (Math.cos(wave * t) + (6 / wave) * Math.sin(wave * t));
  return `linear(${Array.from({ length: 24 }, (_, i) => at(i / 24).toFixed(3)).join(", ")}, 1)`;
};
const SOFT = spring(0.75);
const LIVELY = spring(0.6);

const moving = (styles) => Object.fromEntries(Object.entries(styles).map(
  ([name, css]) => [name, `@media (prefers-reduced-motion: no-preference) {${css}}`]));

const motion = moving({
  "ha-control-switch": `
    .switch .button { transition: transform 420ms ${SOFT}, background-color 180ms ease-in-out, color 180ms ease-in-out; }`,
  "ha-switch": `
    .switch .thumb { transition: translate 380ms ${LIVELY}, scale 300ms ${LIVELY}, background-color 140ms, border-color 140ms; }
    label:not(.disabled):active .switch .thumb { scale: 1.12; }`,
  // No swing for the bar itself: at the very end it would leave a gap behind.
  "ha-control-slider": `
    .container:not(.pressed) .slider-track-bar { transition: transform 320ms ${EASE}, background-color 180ms ease-in-out; }
    .slider .slider-track-bar::after { transition: scale 300ms ${LIVELY}; }
    .pressed .slider .slider-track-bar::after { scale: 1.18; }`,
  "ha-tile-icon": `
    :host { transition: transform 320ms ${LIVELY}; }`,
  "ha-gauge": `
    .value { transition: stroke-dashoffset 900ms ${EASE}; }
    .needle { transition: transform 900ms ${EASE}; }`,
  // Pages of Mozok also rise by 6 px. Here that would throw fixed bars and buttons of the view out of place meanwhile.
  "hui-root": `
    hui-view-container > hui-view { animation: mozok-appear 220ms ${EASE}; }
    @keyframes mozok-appear { from { opacity: 0; } }`,
  "wa-dialog": `
    .dialog.show { animation: mozok-dialog var(--show-duration) ${EASE}; }
    .dialog.hide { animation: mozok-dialog var(--hide-duration) ease reverse; }
    @keyframes mozok-dialog { from { opacity: 0; translate: 0 10px; scale: 0.97; } }`,
  "wa-drawer": `
    .drawer.show { animation-timing-function: ${EASE} !important; }`,
});

// Only what really needs attention breathes, slowly: alert cards, error messages, a triggered alarm, a jammed lock.
const ALARM = `ha-card:has(ha-tile-icon:is([data-domain="alarm_control_panel"][data-state="triggered"], [data-domain="lock"][data-state="jammed"]))`;
const alarms = {  // the tint itself stays without motion; the icon no longer blinks, it used to vanish every second
  "hui-tile-card": `
    ${ALARM}::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background-color: var(--tile-color);
      opacity: 0.12;
      pointer-events: none;
    }
    ${ALARM} ha-tile-container { position: relative; }
    ${ALARM} { --ha-tile-info-secondary-color: var(--primary-text-color); }
    ${ALARM} :is(ha-tile-icon, ha-state-icon) { animation: none !important; }`,
};
const breathing = moving({
  "hui-alert-card": `
    :host { --ha-alert-pulse-duration: 1.8s; --ha-alert-pulse-opacity: 0.24; }`,
  "hui-alert-badge": `
    :host { --ha-alert-pulse-duration: 1.8s; --ha-alert-pulse-opacity: 0.24; }`,
  "ha-alert": `
    .issue-type.error::after { animation: mozok-breathe 3.6s ease-in-out infinite; }
    @keyframes mozok-breathe { 50% { opacity: 0.24; } }`,
  "hui-tile-card": `
    ${ALARM}::before { animation: mozok-breathe 3.6s ease-in-out infinite; }
    @keyframes mozok-breathe { 50% { opacity: 0.24; } }`,
});
