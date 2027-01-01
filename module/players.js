// A player without a cover is a card like all others, with a touch of the accent while it is on, not a solid slab.
const players = {
  "hui-media-control-card": `
    .background.no-image .color-block, .background.off .color-block { background-color: transparent !important; }
    .background.no-image:not(.off) .color-block {
      background-color: color-mix(in srgb, var(--primary-color) 16%, transparent) !important;
    }
    .background.no-image .no-img, .background.off .no-img { background-color: transparent !important; opacity: 0.35; }
    .background.unavailable .no-img { opacity: 0; }
    .player.no-image, .player.off { color: var(--primary-text-color) !important; }`,
  // The line of a song title is as high as Roboto needs, other fonts lose the bottom of "g".
  "hui-marquee": `
    :host { height: 1.4em; }`,
};
