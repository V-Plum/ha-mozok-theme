// The filled part of a slider is as round as the slider itself, Home Assistant keeps it at 8 px. The handle is a dot in
// the centre of that round end instead of a line: size and margins add up to the thickness, so at zero a circle remains.
// In the big sliders of dialogs the dot sits nearer to the end: a full circle there would look like 40 % at zero.
const sliders = {
  "ha-control-slider": `
    .slider .slider-track-bar { --slider-track-bar-border-radius: var(--control-slider-border-radius); }
    .container:has(.slider-track-bar) {
      --handle-size: min(0.4 * var(--control-slider-thickness), 24px);
      --handle-margin: min((var(--control-slider-thickness) - var(--handle-size)) / 2, 18px);
    }
    .container .tooltip.show-handle { --slider-tooltip-offset: calc(0.5 * (2 * var(--handle-margin) + var(--handle-size))); }
    .slider .slider-track-bar::after {
      width: var(--handle-size) !important;
      height: var(--handle-size) !important;
    }
    .slider .slider-track-cursor { border-radius: var(--control-slider-border-radius); }`,
};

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
