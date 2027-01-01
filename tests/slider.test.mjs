// The only place where the module changes what a touch means: the value a slider reads from the pointer.
import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const { css } = load()["ha-control-slider"];

// what Home Assistant does in ha-control-slider: a share of the length to a value; covers and valves are inverted
const percentageToValue = function (share) {
  return (this.max - this.min) * (this.inverted ? 1 - share : share) + this.min;
};
const slider = (size, { on = true, ...more } = {}) => {
  const { prototype } = load({
    prototypes: { "ha-control-slider": { percentageToValue } },
    getComputedStyle: () => ({ getPropertyValue: (name) => (on && name === "--mozok-dot" ? " 1" : "") }),
  })["ha-control-slider"];
  return Object.assign(Object.create(prototype), {
    min: 0, max: 100, vertical: false, shadowRoot: { querySelector: (selector) => (selector === ".container" ? {} : null) }, ...size, ...more,
  });
};
const flat = { offsetWidth: 300, offsetHeight: 40 };
const tall = { offsetWidth: 100, offsetHeight: 320, vertical: true };

for (const [name, size, length, thickness] of [["level", flat, 300, 40], ["upright", tall, 320, 100]]) {
  test(`${name}: both ends can be reached, the middle stays the middle`, () => {
    const s = slider(size);
    assert.equal(s.percentageToValue(0), 0);
    assert.equal(s.percentageToValue(1), 100);
    assert.ok(Math.abs(s.percentageToValue(0.5) - 50) < 1e-9);
  });
  test(`${name}: the value is the one whose dot lies under the finger`, () => {
    const s = slider(size);
    for (let value = 0; value <= 100; value += 5) {
      const dot = thickness / 2 + (value / 100) * (length - thickness);  // the centre of the dot for this value
      assert.ok(Math.abs(s.percentageToValue(dot / length) - value) < 1e-9, `${value}`);
    }
  });
  test(`${name}: never outside the range, never backwards`, () => {
    const s = slider(size, { min: 16, max: 30 });
    let last = 16;
    for (let i = 0; i <= 200; i += 1) {
      const value = s.percentageToValue(i / 200);
      assert.ok(value >= last && value <= 30, `${i}: ${value}`);
      last = value;
    }
  });
}
test("an inverted slider (covers, valves): the ends change places, the dot still lies under the finger", () => {
  const s = slider(flat, { inverted: true });
  assert.equal(s.percentageToValue(0), 100);
  assert.equal(s.percentageToValue(1), 0);
  for (let value = 0; value <= 100; value += 5) {
    const dot = 20 + (1 - value / 100) * 260;
    assert.ok(Math.abs(s.percentageToValue(dot / 300) - value) < 1e-9, `${value}`);
  }
});
test("the styles that draw the dot are the ones that switch this on", () => {
  assert.match(css, /\.container:has\(\.slider-track-bar\) \{\s*--mozok-dot: 1;/);
});
test("without the look of the theme Home Assistant's own way stays", () => {
  const s = slider(flat, { on: false });
  for (const share of [0, 0.05, 0.3, 0.95, 1]) assert.equal(s.percentageToValue(share), share * 100);
});
test("a slider that is not drawn yet, or is as thick as long, is left alone", () => {
  for (const size of [{ offsetWidth: 0, offsetHeight: 0 }, { offsetWidth: 40, offsetHeight: 40 }]) {
    assert.equal(slider(size).percentageToValue(0.1), 10);
  }
});
test("a Home Assistant without this method loads the module all the same", () => {
  assert.equal(load()["ha-control-slider"].prototype.percentageToValue, undefined);
});
