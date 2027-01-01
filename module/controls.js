// The filled part of a slider is as round as the slider itself, Home Assistant keeps it at 8 px. The handle is a dot in
// the centre of that round end instead of a line: size and margins add up to the thickness, so at zero a circle remains.
// The same goes for sliders which Home Assistant draws without a handle (fans, a light that is off): there nothing is
// left at zero.
const sliders = {
  "ha-control-slider": `
    .container:has(.slider-track-bar) {
      --mozok-dot: 1;
      --handle-size: min(0.4 * var(--control-slider-thickness), 24px);
      --handle-margin: calc((var(--control-slider-thickness) - var(--handle-size)) / 2);
    }
    .slider .slider-track-bar {
      --slider-track-bar-border-radius: var(--control-slider-border-radius);
      --slider-size: calc(100% - var(--control-slider-thickness));
    }
    @container style(--value: 0) {
      .slider:dir(ltr) .slider-track-bar:not(.show-handle),
      :host([vertical]) .slider .slider-track-bar:not(.show-handle) { opacity: 0; }
    }
    /* from right to left Home Assistant counts the other way round */
    @container style(--value: 1) {
      :host(:not([vertical])) .slider:dir(rtl) .slider-track-bar:not(.show-handle) { opacity: 0; }
    }
    .container:has(.slider-track-bar) .tooltip {
      --slider-tooltip-range: calc(100% - var(--control-slider-thickness));
      --slider-tooltip-offset: calc(0.5 * var(--control-slider-thickness));
    }
    .slider .slider-track-bar::after {
      width: var(--handle-size) !important;
      height: var(--handle-size) !important;
    }
    .slider .slider-track-cursor { border-radius: var(--control-slider-border-radius); }`,
};

// The dot travels between the centres of the two round ends, but Home Assistant reads the pointer over the whole length:
// near the ends the dot would stay behind the finger. This maps the pointer to the way the dot really has. It asks for
// the styles above, not for the theme: without them (an old browser, another theme, a cursor) nothing may change.
customElements.whenDefined("ha-control-slider").then(({ prototype }) => {
  const original = prototype.percentageToValue;
  if (!original || original.mozok) return;  // the module may be loaded twice
  prototype.percentageToValue = function (share) {
    const box = this.shadowRoot?.querySelector(".container");
    const [length, thickness] = this.vertical ? [this.offsetHeight, this.offsetWidth] : [this.offsetWidth, this.offsetHeight];
    if (!box || length <= thickness || getComputedStyle(box).getPropertyValue("--mozok-dot").trim() !== "1") {
      return original.call(this, share);
    }
    return original.call(this, Math.min(1, Math.max(0, (share * length - thickness / 2) / (length - thickness))));
  };
  prototype.percentageToValue.mozok = true;
});

// "Off" is quiet: by default its knob is a solid light grey, brighter than most things that are on.
const switches = {
  "ha-control-switch": `
    .switch:not([checked]) .button {
      background-color: var(--mozok-switch-off, color-mix(in srgb, var(--primary-text-color) 16%, transparent));
      color: var(--mozok-switch-off-ink, var(--secondary-text-color));
    }`,
  // For a lock "off" means unlocked or jammed: that must stay loud.
  "ha-state-control-lock-toggle": `
    ha-control-switch { --mozok-switch-off: var(--control-switch-off-color); --mozok-switch-off-ink: white; }`,
};
