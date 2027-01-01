// The energy card, alive: what flows glows, a line with nothing in it steps back. Home Assistant draws the running dots
// only when movement is allowed, so without them every line stays as it is.
const flows = {  // dot: colour, line
  gas: ["gas", "gas"],
  water: ["water", "water"],
  solar: ["solar", "solar"],
  return: ["grid-return", "return"],
  grid: ["grid-consumption", "grid"],
  "battery-house": ["battery-out", "battery-house"],
  "battery-solar": ["battery-in", "battery-solar"],
  "battery-from-grid": ["grid-consumption", "battery-grid"],
  "battery-to-grid": ["grid-return", "battery-grid"],
};
// circle: its colour and the dots that leave or reach it
const ends = {
  solar: ["solar", ".solar, .return:not([data-path=grid]), .battery-solar"],
  grid: ["grid-consumption", ".grid, .return, .battery-from-grid, .battery-to-grid"],
  battery: ["battery-out", ".battery-house, .battery-solar, .battery-from-grid, .battery-to-grid"],
  gas: ["gas", ".gas"],
  water: ["water", ".water"],
};
const list = (object, css) => Object.entries(object).map(css).join("\n");

const energy = {
  "hui-energy-distribution-card": `
    @media (prefers-reduced-motion: no-preference) {
      .lines path { stroke-opacity: 0.28; transition: stroke-opacity 400ms ${EASE}; }
      ${list(flows, ([dot, [, line]]) => `.lines .flow:has(.flow-dot.${dot}[data-path="${line}"]) #${line} { stroke-opacity: 1; }`)}
      .lines .flow:has(.flow-dot.return[data-path="grid"]) #grid { stroke-opacity: 1; }
    }`,
};
const energyGlow = glowing({
  "hui-energy-distribution-card": `
    ${list(flows, ([dot, [colour]]) => `.flow-dot.${dot} { box-shadow: 0 0 10px 2px ${halo(`var(--energy-${colour}-color)`, "70%")}; }`)}
    ${list(ends, ([name, [colour, dots]]) => `.card-content:has(.flow-dot:is(${dots})) .circle-container.${name} .circle {
      box-shadow: 0 0 18px ${halo(`var(--energy-${colour}-color)`, "38%")};
    }`)}`,
});
