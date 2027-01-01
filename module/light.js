// Light that answers: it spreads from the finger over the glass, and the edge of a card catches it near the mouse.
const answering = glowing({
  "ha-ripple": `
    .press {
      background: radial-gradient(closest-side,
        var(--ha-ripple-pressed-color, var(--ha-ripple-color, var(--primary-color))) 30%, transparent 100%);
      transition-duration: 500ms, 650ms;
    }
    .pressed .press { opacity: max(0.24, var(--ha-ripple-pressed-opacity, 0.24)); transition-duration: 105ms, 650ms; }`,
  "ha-card": `
    @media (hover: hover) {
      :host([data-mozok-edge])::after {
        content: "";
        position: absolute;
        inset: calc(-1 * var(--ha-card-border-width, 1px));
        /* a real border under a mask: a ring cut out with a mask is thinner in the corners than along the sides */
        border: var(--ha-card-border-width, 1px) solid var(--primary-color);
        border-radius: inherit;
        --mozok-x: inherit;
        --mozok-y: inherit;
        mask: radial-gradient(circle 170px at var(--mozok-x) var(--mozok-y), #000, transparent);
        pointer-events: none;
      }
      @media (prefers-reduced-motion: no-preference) { :host([data-mozok-edge])::after { animation: mozok-edge 250ms; } }
      /* a card that hides what sticks out would cut the light off its own border */
      :host([data-mozok-edge][data-mozok-clips]) { overflow: clip !important; overflow-clip-margin: border-box !important; }
      /* a card with something to scroll: the ring would scroll along and bring scrollbars of its own, so the border itself lights up */
      :host([data-mozok-edge][data-mozok-scrolls]) { border-color: color-mix(in srgb, var(--primary-color) 55%, transparent) !important; }
      :host([data-mozok-edge][data-mozok-scrolls])::after { display: none; }
      @keyframes mozok-edge { from { opacity: 0; } }
    }`,
});

// Registered as not inherited: a move of the mouse then concerns the card alone and not everything inside it.
for (const name of ["--mozok-x", "--mozok-y"]) {
  try { CSS.registerProperty({ name, syntax: "<length>", inherits: false, initialValue: "0px" }); } catch { /* done before */ }
}
const markEdge = mark("data-mozok-edge");
let edgeFrame = 0, edged = null, free = false, overflow = "", ring = 1;
// Asked again at every move: a list can grow under the mouse, and it has to stay scrollable. The ring itself does not count.
const fitEdge = (card) => {
  const scrolls = /scroll/.test(overflow) || (/auto/.test(overflow)
    && (card.scrollHeight > card.clientHeight + ring || card.scrollWidth > card.clientWidth + ring));
  card.toggleAttribute("data-mozok-scrolls", scrolls);
  card.toggleAttribute("data-mozok-clips", !scrolls && /^(hidden|auto)/.test(overflow));
};
on(["pointermove"], (e) => {
  if (e.pointerType !== "mouse" || edgeFrame || !alive) return;
  const card = e.composedPath().find((el) => el.localName === "ha-card") ?? null;
  edgeFrame = requestAnimationFrame(() => {
    edgeFrame = 0;
    if (card !== edged) {  // alarms and error cards already use this box for their own light: leave it to them
      // and a heading is a card without an edge
      free = !!card && getComputedStyle(card, "::after").content === "none" && getComputedStyle(card).borderTopWidth !== "0px";
      if (free) {
        const style = getComputedStyle(card);
        overflow = style.overflow;
        ring = parseFloat(style.borderTopWidth) + 1;
        fitEdge(card);
      }
      markEdge(free ? card : null);
      edged = card;
    } else if (free) fitEdge(card);
    if (!free) return;
    const { left, top } = card.getBoundingClientRect();
    card.style.setProperty("--mozok-x", `${Math.round(e.clientX - left)}px`);
    card.style.setProperty("--mozok-y", `${Math.round(e.clientY - top)}px`);
  });
});
document.documentElement.addEventListener("pointerleave", () => {
  cancelAnimationFrame(edgeFrame);
  edgeFrame = 0;
  markEdge(null);
  edged = null;
  free = false;
});
