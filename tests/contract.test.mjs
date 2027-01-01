// The module leans on inner names of the Home Assistant frontend. This finds the ones a version no longer has.
//   FRONTEND=<checkout of home-assistant/frontend> node --test tests/contract.test.mjs
// EARLY=1 also accepts what is known to be gone in the development version, so that only news are reported.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { load } from "./load.mjs";
import { CODE, ELSEWHERE, INHERITED, KNOWN_EARLY, OUTSIDE } from "./names.mjs";

const root = process.env.FRONTEND;
const words = (text) => text.match(/[a-zA-Z][\w-]*/g) ?? [];
const all = (text, pattern) => [...text.matchAll(pattern)].map((m) => m[1]);

/** What the styles of the module expect inside a component. */
function wanted(css, themed) {
  const plain = css.replace(/\/\*[^]*?\*\//g, "");
  const selectors = (plain.match(/[^{};]+(?=\{)/g) ?? []).filter((s) => !s.trim().startsWith("@")).join("\n");
  const bare = selectors.replace(/"[^"]*"/g, '""');
  return [
    ...all(bare, /[.#]([a-zA-Z][\w-]*)/g).map((n) => `.${n}`),
    ...all(bare, /\[([a-z][\w-]*)/g).filter((n) => !n.startsWith("data-mozok")).map((n) => `[${n}]`),
    ...all(bare.replace(/[.#][\w-]+|\[[^\]]*\]|:[\w-]+/g, " "), /(?<![\w-])([a-z]+-[\w-]+)/g).map((n) => `<${n}>`),
    ...all(plain, /(--[a-zA-Z][\w-]*)/g).filter((n) => !n.startsWith("--mozok") && !themed.has(n)),
  ];
}
/** The same kinds of names as a component really has them: a word in a comment or a property called like a class does not count. */
function offered(text) {
  const css = all(text, /css`([^]*?)`/g).join("\n");
  const inClass = [...all(text, /\bclass(?:Name)?=\s*"([^"]*)"/g), ...all(text, /\bclass=\$\{((?:[^{}]|\{[^{}]*\})*)\}/g),
    ...all(text, /classMap\(\s*(\{[^]*?\})\s*\)/g), ...all(text, /classList\.\w+\(([^)]*)\)/g), ...all(text, /\bid="([^"]*)"/g)];
  return new Set([
    ...inClass.flatMap(words).map((n) => `.${n}`), ...all(css, /[.#]([a-zA-Z][\w-]*)/g).map((n) => `.${n}`),
    ...all(text, /[\s?]([a-z][\w-]*)=(?=["$])/g).map((n) => `[${n}]`), ...all(css, /\[([a-z][\w-]*)/g).map((n) => `[${n}]`),
    ...all(text, /reflect: true[^)]*\}\)\s*(?:public |private |protected )?(\w+)/g).map((n) => `[${n}]`),
    ...all(text, /attribute: "([\w-]+)"/g).map((n) => `[${n}]`),
    ...all(text, /(?:<|createElement\(")([a-z]+-[\w-]+)/g).map((n) => `<${n}>`), ...all(css, /(?<![\w.#-])([a-z]+-[\w-]+)(?=[^;{}]*\{)/g).map((n) => `<${n}>`),
    ...(text.match(/--[a-zA-Z][\w-]*/g) ?? []),
    ...all(text, /(?<![\w"'])(\w+)\s*(?:[(=:;]|\?:|!:|<)/g).map((n) => `${n}()`),
  ]);
}

if (!root) test("contract with the Home Assistant frontend", { skip: "set FRONTEND" }, () => {});
else {
  const files = readdirSync(join(root, "src"), { recursive: true }).filter((f) => f.endsWith(".ts"))
    .map((f) => readFileSync(join(root, "src", f), "utf-8").replace(/\/\*[^]*?\*\/|^\s*\/\/.*$/gm, ""));
  const named = (name) => files.find((t) => new RegExp(`(class|export const) ${name}\\b`).test(t));
  // a component together with the classes, mixins and shared styles it is made from
  const whole = (text, done = new Set()) => {
    if (!text || done.has(text)) return "";
    done.add(text);
    const parents = all(text, /class \w+\s+extends ([^{]+)\{/g).flatMap(words).filter((n) => n !== "LitElement");
    const styles = all(text, /static (?:override )?(?:get )?styles[^]*?[[{]([^]*?)css`/g).flatMap(words).filter((n) => /style/i.test(n));
    return [text, ...[...parents, ...styles].map((n) => whole(named(n), done))].join("\n");
  };
  const anywhere = new Set(files.flatMap((t) => [...offered(t)]));
  const themed = new Set(all(readFileSync(new URL("../themes/mozok.yaml", import.meta.url), "utf-8"), /^ +([\w-]+): "/gm).map((n) => `--${n}`));
  const loaded = load();
  for (const name of new Set([...Object.keys(loaded), ...Object.keys(CODE)])) {
    if (OUTSIDE.test(name)) continue;
    test(name, () => {
      const own = files.find((t) => new RegExp(`(customElement\\(|customElements\\.define\\()\\s*["']${name}["']`).test(t));
      assert.ok(own, "no such component");
      const has = offered(whole(own));
      const fine = new Set([...(INHERITED[name] ?? []), ...(process.env.EARLY ? KNOWN_EARLY[name] ?? [] : [])]);
      const shared = (n) => /^--(ha|wa)-/.test(n) || ELSEWHERE[name]?.includes(n);
      const missing = [...new Set([...wanted(loaded[name]?.css ?? "", themed), ...(CODE[name] ?? [])])]
        .filter((n) => !has.has(n) && !fine.has(n) && !(shared(n) && anywhere.has(n)));
      assert.deepEqual(missing, []);
    });
  }
}
