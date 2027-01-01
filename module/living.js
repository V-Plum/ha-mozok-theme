// The theme shows how the home lives: the light behind the glass follows the sun, a reading that has just changed lights
// up, fans turn, heating and cooling can be seen.
const root = document.documentElement;
let alive = false;  // whether the theme with light is on; look() keeps it up to date
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Both spots keep their lightness and strength, only the hue moves; an alarm is more saturated. The contrast of
// every one of these colours is checked in scripts/build.py.
const HUES = { dawn: [65, 350], dusk: [345, 290], night: [285, 300] };
const share = (x) => Math.round(Math.min(1, Math.max(0, x)) * 20) * 5;  // in steps of 5 %, to repaint the page rarely
const turned = (base, hue, percent) => `color-mix(in oklab, ${base}, oklch(from ${base} l c ${hue}) ${percent}%)`;
function sky(states) {
  const sun = states["sun.sun"]?.attributes;
  const alarm = Object.keys(states).some((id) => id.startsWith("alarm_control_panel.") && states[id].state === "triggered");
  const height = sun?.elevation ?? 30;
  const low = share(1.3 - Math.abs(height - 1) / 7), night = share((-height - 3) / 6);
  return [0, 1].map((i) => {
    const base = `var(--mozok-sky-${i + 1})`;
    if (alarm) return `oklch(from ${base} calc(l + 0.02) 0.165 22)`;
    const dark = night ? turned(base, HUES.night[i], night) : base;
    return low ? `color-mix(in oklab, ${dark}, oklch(from ${base} l c ${HUES[sun.rising ? "dawn" : "dusk"][i]}) ${low}%)` : dark;
  });
}
let shown = "";
const SKY = CSS.supports("color", "oklch(from red calc(l + 0.02) 0.165 22)");
const look = () => {
  if (document.hidden) return;
  alive = getComputedStyle(root).getPropertyValue("--mozok-halo").trim() === "1";
  if (!SKY) return;
  const states = document.querySelector("home-assistant")?.hass?.states;
  const now = states && alive ? sky(states) : ["", ""];
  if (now.join() === shown) return;
  shown = now.join();
  now.forEach((colour, i) => root.style.setProperty(`--mozok-sky-now-${i + 1}`, colour));
};
if (!window.mozokModule) {
  setInterval(look, 4000);
  ["location-changed", "popstate"].forEach((n) => window.addEventListener(n, () => setTimeout(look, 30)));
  document.addEventListener("visibilitychange", look);
  setTimeout(look, 500);
}

// A reading lights up when it changes, at most twice a minute: power meters change every few seconds.
const seen = new WeakMap();
const shine = (host, state, target) => {
  if (!state || state.state === "" || Number.isNaN(Number(state.state))) return;
  const last = seen.get(host);
  const same = last?.id === state.entity_id;
  if (same && last.state === state.state) return;
  const now = Date.now();
  const due = same && now - last.at > 30000 && !calm.matches && !document.hidden && alive;
  seen.set(host, { id: state.entity_id, state: state.state, at: due || !same ? now : last.at });
  if (due) target()?.animate([{ color: "var(--primary-color)", textShadow: "0 0 14px var(--primary-color)" }, {}], { duration: 1600, easing: "ease-out" });
};
after("state-display", (el) => shine(el, el.stateObj, () => el));
after("hui-sensor-entity-row", (row) => shine(row, row.hass?.states[row._config?.entity], () => row.shadowRoot.querySelector("hui-generic-entity-row")?.shadowRoot.querySelector(".state")));
after("hui-entity-card", (card) => shine(card, card.hass?.states[card._config?.entity], () => card.shadowRoot.querySelector(".value")));

after("hui-tile-card", (card) => {
  const state = card.hass?.states[card._config?.entity];
  const domain = state?.entity_id.split(".")[0];
  const icon = card._config?.icon ?? card.hass?.entities?.[state?.entity_id]?.icon ?? state?.attributes.icon ?? "fan";
  const turns = domain === "fan" && state.state === "on" && icon.includes("fan");  // a filter or a vent does not turn
  card.toggleAttribute("data-mozok-turns", turns);
  if (turns) card.style.setProperty("--mozok-turn", `${(4 - 3 * (state.attributes.percentage ?? 50) / 100).toFixed(1)}s`);
  card.toggleAttribute("data-mozok-air", domain === "climate"
    && ["heating", "cooling", "heat", "cool"].includes(state.attributes.hvac_action ?? state.state));
});
const AIR = ":host([data-mozok-air]) ha-card";
const devices = glowing({
  "hui-tile-card": `
    ${AIR}::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: radial-gradient(130% 90% at 50% 115%, ${halo("var(--tile-color)", "34%")}, transparent 75%);
      pointer-events: none;
    }
    ${AIR} ha-tile-container { position: relative; }`,
});
const devicesMotion = moving(glowing({
  "hui-tile-card": `
    :host([data-mozok-turns]) ha-state-icon { animation: mozok-turn var(--mozok-turn) linear infinite; }
    @keyframes mozok-turn { to { rotate: 360deg; } }
    /* a few breaths, then still: it lies on blurred glass, and heating is on all winter */
    ${AIR}::before { animation: mozok-air 5s ease-in-out 4; }
    @keyframes mozok-air { 50% { opacity: 0.45; } }`,
}));
