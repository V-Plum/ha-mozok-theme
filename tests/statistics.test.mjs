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
test("bars keep the strength of their filling and outline, also without a legend", () => {
  const bar = (type, fill, edge) => ({ id: `sensor.a-${type}`, type: "bar", color: `#338ced${fill}`, itemStyle: { borderColor: `#338ced${edge}`, borderWidth: 1.5 }, data: [] });
  for (const edge of ["7F", "00"]) {
    const bars = [bar("min", "3F", edge), bar("mean", "7F", ""), bar("max", "3F", edge)];
    assert.deepEqual(draw(bars).map((c) => c.toLowerCase()), ["#00a8883f", "#338ced7f", "#e766243f"]);
    assert.deepEqual(bars.map((b) => b.itemStyle.borderColor), [`#00a888${edge}`, "#338ced", `#e76624${edge}`]);
  }
});
test("stacked lines: the layer has the colour of its line, a band keeps its own", () => {
  const layer = (stack) => ({ ...line("sensor.a-max", "#338ced"), stack, areaStyle: { color: "#338ced3F" } });
  for (const [stack, colour] of [["band-stacked", "#e766243F"], ["band-sensor.a", "#338ced3F"]]) {
    const data = [line("sensor.a-mean", "#338ced"), layer(stack)];
    draw(data);
    assert.equal(data[1].areaStyle.color, colour);
  }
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
