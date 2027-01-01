// The module leans on inner names of the Home Assistant frontend. This finds the ones a version no longer has.
//   FRONTEND=<checkout of home-assistant/frontend> node --test tests/contract.test.mjs
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { load } from "./load.mjs";

const root = process.env.FRONTEND;
const METHODS = {  // what the module replaces or reads from code, besides styles
  "ha-chart-base": ["_createTheme", "_getSeries"],
  "ha-control-slider": ["percentageToValue"],
  "ha-gauge": ["_sortedLevels"],
  "hui-tile-card": ["_config"],
  "hui-entity-card": ["_config"],
  "hui-sensor-entity-row": ["_config"],
  "state-display": ["stateObj"],
};
const OUTSIDE = /^wa-/;  // Web Awesome, a package of its own
const INHERITED = {  // names that come from there into components of Home Assistant
  "ha-dropdown-item": ["details"],
  "ha-tab-group": ["tab-group-has-scroll-controls", "nav-container", "scroll-button-start", "scroll-button-end"],
};

if (!root) test("contract with the Home Assistant frontend", { skip: "set FRONTEND" }, () => {});
else {
  const files = readdirSync(join(root, "src"), { recursive: true }).filter((f) => f.endsWith(".ts"))
    .map((f) => readFileSync(join(root, "src", f), "utf-8"));
  const withClass = (name) => files.find((t) => new RegExp(`(class|export const) ${name}\\b`).test(t));
  // a component together with the classes and mixins it is made from
  const whole = (text, depth = 0) => {
    if (!text || depth > 3) return "";
    const parents = [...text.matchAll(/class \w+\s+extends ([^{]+)\{/g)]
      .flatMap((m) => m[1].match(/\w+/g)).filter((n) => n !== "LitElement");
    return [text, ...parents.map((n) => withClass(n)).filter((t) => t && t !== text).map((t) => whole(t, depth + 1))].join("\n");
  };
  for (const [name, { css }] of Object.entries(load())) {
    if (OUTSIDE.test(name)) continue;
    test(name, () => {
      const own = files.find((t) => new RegExp(`(customElement\\(|customElements\\.define\\()\\s*["']${name}["']`).test(t));
      assert.ok(own, "no such component");
      const text = whole(own);
      const selectors = css.replace(/\/\*[^]*?\*\//g, "").match(/[^{};]+(?=\{)/g)?.filter((s) => !s.trim().startsWith("@")).join("\n") ?? "";
      const names = [...selectors.matchAll(/[.#]([a-zA-Z][\w-]*)/g)].map((m) => m[1]);
      const missing = [...new Set([...names, ...(METHODS[name] ?? [])])]
        .filter((n) => !INHERITED[name]?.includes(n) && !new RegExp(`(?<![\\w-])${n}(?![\\w-])`).test(text));
      assert.deepEqual(missing, []);
    });
  }
}
