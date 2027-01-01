/* Mozok theme, optional module: what theme variables alone cannot do.
 *
 * Adds style sheets to Home Assistant's own components. Every rule sits in a style query on --mozok-module, which
 * only the Mozok themes set, so other themes are not affected. In a browser without style queries nothing changes.
 */
const WHEN = "@container style(--mozok-module: 1)";

// Shared by several parts.
const EASE = "cubic-bezier(0.2, 0, 0, 1)";  // as in Mozok
const moving = (styles) => Object.fromEntries(Object.entries(styles).map(
  ([name, css]) => [name, `@media (prefers-reduced-motion: no-preference) {${css}}`]));
// what alarms: a triggered alarm, a jammed lock
const ALARM = `ha-card:has(ha-tile-icon:is([data-domain="alarm_control_panel"][data-state="triggered"], [data-domain="lock"][data-state="jammed"]))`;
// light of the theme: see glow.js
const glowing = (styles) => Object.fromEntries(Object.entries(styles).map(
  ([name, css]) => [name, `@container style(--mozok-halo: 1) and style(--mozok-trial: 1) {${css}}`]));
const halo = (colour, share) => `color-mix(in srgb, ${colour} ${share}, transparent)`;
// an attribute that one element at a time has
function mark(name) {
  let current = null;
  return (card) => {
    if (card === current) return;
    current?.removeAttribute(name);
    card?.setAttribute(name, "");
    current = card;
  };
}
const on = (names, listener) => names.forEach((n) => window.addEventListener(n, listener, { capture: true, passive: true }));
