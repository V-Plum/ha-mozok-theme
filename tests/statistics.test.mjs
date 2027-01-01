// The colours of several statistics of one sensor.
import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const COLOURS = { "--mozok-module": "1", "--graph-color-1": "#338ced", "--graph-color-2": "#e76624", "--graph-color-3": "#00a888" };
const line = (id, color) => ({ id, type: "line", color, data: [] });
const draw = (data, colours = COLOURS) => {
  const { prototype } = load({
    prototypes: { "ha-chart-base": { willUpdate() {}, _createTheme() {}, _getSeries() {} } },
    getComputedStyle: () => ({ getPropertyValue: (name) => colours[name] ?? "" }),
  })["ha-chart-base"];
  Object.assign(Object.create(prototype), { data }).willUpdate(new Map([["data", undefined]]));
  return data.map((s) => s.color);
};
const three = (id, c = "#338ced") => [line(`${id}-min`, `${c}7F`), line(`${id}-mean`, c), line(`${id}-max`, `${c}7F`)];

test("one sensor: minimum, average and maximum differ", () => {
  assert.deepEqual(draw([...three("sensor.a"), line("sensor.a", "#338ced")]), ["#00a888", "#338ced", "#e76624", "#338ced"]);
});
test("bars: outline and filling", () => {
  const bars = ["mean", "max"].map((t) => ({ id: `sensor.a-${t}`, type: "bar", color: "#338ced7F", itemStyle: { borderColor: "#338ced", borderWidth: 1.5 }, data: [] }));
  assert.deepEqual(draw(bars), ["#338ced7F", "#e766247F"]);
  assert.deepEqual(bars[1].itemStyle, { borderColor: "#e76624", borderWidth: 1.5 });
});
test("several sensors keep a colour each", () => {
  const data = [...three("sensor.a"), ...three("sensor.b", "#e76624")];
  const before = data.map((s) => s.color);
  assert.deepEqual(draw(data), before);
});
test("a colour chosen in the card, hidden lines around a band, other charts and other themes stay", () => {
  for (const [data, colours] of [
    [three("sensor.a", "#ff00ff")],
    [[line("sensor.a-min", "#338ced00"), line("sensor.a-mean", "#338ced"), line("sensor.a-max", "#338ced00")]],
    [[...three("sensor.a"), line("something", "#338ced")]],
    [three("sensor.a"), { ...COLOURS, "--mozok-module": "" }],
  ]) {
    const before = data.map((s) => s.color);
    assert.deepEqual(draw(data, colours), before);
  }
});
