// The light on the edge of a card follows the mouse. The mouse may leave the window and come back somewhere else.
import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const page = () => {
  const heard = {}, frames = [], later = [];
  const listen = (name, use) => (heard[name] ??= []).push(use);
  const nothing = () => {};
  const document = {
    adoptedStyleSheets: [], addEventListener: nothing, querySelector: () => null, querySelectorAll: () => [],
    documentElement: { addEventListener: listen, style: { setProperty: nothing }, getAttribute: () => null, setAttribute: nothing, removeAttribute: nothing, toggleAttribute: nothing },
  };
  load({
    getComputedStyle: () => ({ content: "none", borderTopWidth: "1px", overflow: "visible", getPropertyValue: (name) => (name === "--mozok-halo" ? "1" : "") }),
    more: {
      document, window: { addEventListener: listen }, cancelAnimationFrame: nothing,
      requestAnimationFrame: (use) => frames.push(use), setTimeout: (use) => later.push(use),
    },
  });
  later.forEach((use) => use());  // the module looks half a second after loading whether the theme is on
  return {
    move: (...path) => {
      heard.pointermove.forEach((use) => use({ type: "pointermove", pointerType: "mouse", clientX: 5, clientY: 5, composedPath: () => path }));
      const now = frames.splice(0);
      now.forEach((use) => use());
      return now.length;
    },
    leave: () => heard.pointerleave.forEach((use) => use({ type: "pointerleave" })),
  };
};
const card = () => {
  const has = new Set(), set = {};
  return {
    localName: "ha-card", has, set, scrollHeight: 10, clientHeight: 10, scrollWidth: 10, clientWidth: 10,
    toggleAttribute: (name, on = !has.has(name)) => (on ? has.add(name) : has.delete(name)),
    setAttribute: (name) => has.add(name), removeAttribute: (name) => has.delete(name),
    getBoundingClientRect: () => ({ left: 0, top: 0 }), style: { setProperty: (name, value) => { set[name] = value; } },
  };
};

test("the card under the mouse gets the light", () => {
  const { move } = page(), one = card();
  assert.ok(move(one) > 0);
  assert.ok(one.has.has("data-mozok-edge"));
  assert.equal(one.set["--mozok-x"], "5px");
});

test("leaving the window from a card and coming back beside the cards is no error", () => {
  const { move, leave } = page(), one = card();
  move(one);
  leave();
  assert.ok(!one.has.has("data-mozok-edge"));
  assert.doesNotThrow(() => move({ localName: "div" }));
  move(one);
  assert.ok(one.has.has("data-mozok-edge"));
});
