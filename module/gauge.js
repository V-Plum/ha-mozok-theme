// Round ends of the scale. Every stroke has a butt end set in place, hence !important. The last level ends with a tiny
// stroke of its own, so only that one is rounded and the borders between the levels stay straight.
const gauge = {
  "ha-gauge": `
    .gauge { overflow: visible; }
    .levels-base, .levels-base + .level, .level:has(+ .needle), .level:has(+ .value), .value { stroke-linecap: round !important; }
    /* that tiny stroke is round on both sides: cut the inner one, or the last level would look longer than it is */
    .level + .level:has(+ .needle) { clip-path: inset(0 -7px -7px -7px) fill-box; }`,
};
