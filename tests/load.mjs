// Runs the built module without a browser and keeps what it does to every component of Home Assistant.
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../www/mozok-theme.js", import.meta.url), "utf-8");

/** prototypes: { component: its methods before the module touches them }. Gives { component: { prototype, css } }. */
export function load({ prototypes = {}, getComputedStyle = () => ({ getPropertyValue: () => "" }), more = {} } = {}) {
  const components = {};
  const component = (name) => (components[name] ??= { prototype: prototypes[name] ?? {}, elementStyles: [] });
  class CSSStyleSheet { replaceSync(text) { this.text = text; } }
  const nothing = () => {};
  const document = {
    adoptedStyleSheets: [], documentElement: { addEventListener: nothing, style: { setProperty: nothing } },
    addEventListener: nothing, querySelector: () => null, querySelectorAll: () => [],
  };
  const globals = {
    window: { addEventListener: nothing }, document, CSSStyleSheet, getComputedStyle,
    customElements: { whenDefined: (name) => ({ then: (use) => use(component(name)) }) },
    matchMedia: () => ({ matches: false }), CSS: { supports: () => true, registerProperty: nothing },
    setInterval: nothing, setTimeout: nothing, requestAnimationFrame: nothing, ...more,
  };
  new Function(...Object.keys(globals), source)(...Object.values(globals));
  return Object.fromEntries(Object.entries(components).map(([name, { prototype, elementStyles }]) =>
    [name, { prototype, css: elementStyles.map((sheet) => sheet.text).join("\n") }]));
}
