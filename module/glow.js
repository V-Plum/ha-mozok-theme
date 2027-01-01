// Light, as under the rings of Mozok: only what is on, measured or alarming glows, in its own colour. Shadows do it almost
// everywhere, as they are cheap to draw; only the arc of a gauge needs a filter. Mozok Solid sets --mozok-halo to 0.
const glowing = (styles) => Object.fromEntries(Object.entries(styles).map(
  ([name, css]) => [name, `@container style(--mozok-halo: 1) and style(--mozok-trial: 1) {${css}}`]));
const halo = (colour, share) => `color-mix(in srgb, ${colour} ${share}, transparent)`;

const glow = glowing({
  "ha-gauge": `
    .value { filter: drop-shadow(0 0 3.5px ${halo("var(--gauge-color)", "70%")}); }
    .level[data-mozok-now] { stroke-dasharray: var(--mozok-length); filter: drop-shadow(0 0 3.5px var(--mozok-level)); }`,
  // A lamp lights its tile: the brighter the lamp, the wider and stronger. --mozok-lamp is its brightness, 0 to 1.
  "hui-tile-card": `
    ha-card.active:has(ha-tile-icon[data-domain="light"]):not(:has(ha-tile-container[focused])) {
      --mozok-lit: var(--mozok-lamp, 0.6);
      box-shadow: var(--ha-card-box-shadow), 0 0 calc(8px + 20px * var(--mozok-lit)) ${halo("var(--tile-color)", "calc(8% + 34% * var(--mozok-lit))")};
      border-color: ${halo("var(--tile-color)", "calc(14% + 30% * var(--mozok-lit))")};
      background-image: radial-gradient(circle 150px at var(--mozok-lamp-x, var(--mozok-side, 28px)) 28px, ${halo("var(--tile-color)", "calc(4% + 18% * var(--mozok-lit))")}, transparent);
    }
    ha-card:dir(rtl) { --mozok-side: calc(100% - 28px); }
    ha-card:not(.active) { --mozok-slider-light: none; }
    ${ALARM}::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow: 0 0 26px ${halo("var(--tile-color)", "45%")};
      pointer-events: none;
    }`,
  "hui-alert-card": `
    ha-card.pulse { box-shadow: var(--ha-card-box-shadow), 0 0 26px ${halo("var(--ha-alert-color)", "45%")}; }`,
  // The slider cuts off what reaches beyond it, so the light comes from a copy of the filled part below it.
  "ha-control-slider": `
    .container:has(.slider-track-bar.start)::before {
      content: "";
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      width: calc(var(--control-slider-thickness) + var(--value) * (100% - var(--control-slider-thickness)));
      border-radius: var(--control-slider-border-radius);
      box-shadow: var(--mozok-slider-light, 0 0 14px ${halo("var(--control-slider-color)", "38%")});
      pointer-events: none;
    }
    :host([vertical]) .container:has(.slider-track-bar.start)::before {
      inset: auto 0 0;
      width: auto;
      height: calc(var(--control-slider-thickness) + var(--value) * (100% - var(--control-slider-thickness)));
    }
    /* from right to left Home Assistant turns --value of a horizontal slider round */
    :host(:not([vertical])) .container:dir(rtl):has(.slider-track-bar.start)::before {
      inset: 0 0 0 auto;
      width: calc(var(--control-slider-thickness) + (1 - var(--value)) * (100% - var(--control-slider-thickness)));
    }
    @container style(--value: 0) {
      :host([vertical]) .container::before, .container:dir(ltr)::before { opacity: 0; }
    }
    @container style(--value: 1) {
      :host(:not([vertical])) .container:dir(rtl)::before { opacity: 0; }
    }`,
  "ha-control-switch": `
    .switch[checked]:not([disabled]) .button { box-shadow: 0 0 14px ${halo("var(--control-switch-on-color)", "45%")}; }`,
  "ha-switch": `
    label.checked:not(.disabled) .switch { box-shadow: 0 0 10px ${halo("var(--primary-color)", "32%")}; }`,
});
const glowingMotion = moving(glowing({
  "ha-control-slider": `
    .container:not(.pressed)::before { transition: width 320ms ${EASE}, height 320ms ${EASE}; }`,
  "hui-tile-card": `
    ${ALARM}::after { animation: mozok-halo 3.6s ease-in-out infinite; }
    @keyframes mozok-halo { 50% { opacity: 0.4; } }`,
}));

// Two things styles cannot know: how bright a lamp is, and which zone of a gauge the needle stands in.
const after = (name, mark) => customElements.whenDefined(name).then(({ prototype }) => {
  const original = prototype.updated;
  if (original?.mozok) return;  // the module may be loaded twice
  prototype.updated = function (...args) {
    original?.apply(this, args);
    try { mark(this); } catch { /* another version of Home Assistant: no glow here, nothing else may break */ }
  };
  prototype.updated.mozok = true;
});
after("hui-tile-card", (card) => {
  const lamp = card.hass?.states[card._config?.entity];
  if (!lamp?.entity_id.startsWith("light.")) return card.style.removeProperty("--mozok-lamp");
  const share = (lamp.attributes.brightness ?? 255) / 255;
  card.style.setProperty("--mozok-lamp", share.toFixed(2));
  card.style.setProperty("--mozok-lamp-x", card._config.vertical ? "50%" : "");  // where the icon is
});
after("ha-gauge", (gauge) => {
  const levels = gauge._sortedLevels ?? [];
  // off the scale the needle stops at its end, in the first or the last zone that can be seen
  const now = Math.max(0, levels.findLastIndex(({ level }) => level <= gauge.value && level < gauge.max));
  const turn = (value) => Math.min(1, Math.max(0, (value - gauge.min) / (gauge.max - gauge.min))) * Math.PI * 40;
  gauge.shadowRoot.querySelectorAll(".level").forEach((path, i) => {
    const on = i === now;
    path.toggleAttribute("data-mozok-now", on);
    // every zone is drawn up to the end of the scale, under the next ones: cut it, or the whole scale would glow
    const length = on && i + 1 < levels.length ? turn(levels[i + 1].level) - turn(levels[i].level) : 0;
    path.style.setProperty("--mozok-length", length ? `${length} 999` : "none");
    path.style.setProperty("--mozok-level", path.getAttribute("stroke"));
  });
});

// On trial: the glow shows on the page "theme-test" only, until it has proved smooth on a phone.
const trial = new CSSStyleSheet();
trial.replaceSync("html[data-mozok-trial] { --mozok-trial: 1; }");
const tryOut = () => document.documentElement.toggleAttribute("data-mozok-trial", location.pathname.endsWith("/theme-test"));
window.addEventListener("location-changed", tryOut);
window.addEventListener("popstate", tryOut);
tryOut();
