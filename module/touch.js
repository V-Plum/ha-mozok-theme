// Cards that do something answer to the pointer: brighter under the mouse, slightly smaller while pressed. CSS alone
// cannot tell them from the others, because in a tile the part that reacts is inside another component.
const touch = {
  "ha-card": `
    :host([data-mozok-hover]) {
      border-color: color-mix(in srgb, var(--primary-text-color) 18%, transparent);
      box-shadow: var(--ha-card-box-shadow), inset 0 0 0 999px color-mix(in srgb, var(--primary-text-color) 4%, transparent);
    }`,
};
const pressing = moving({
  "ha-card": `
    :host { transition: all 300ms ease-out, scale 320ms ${SOFT} !important; }
    :host([data-mozok-press]) { scale: 0.98; transition: all 300ms ease-out, scale 140ms ${EASE} 40ms !important; }`,
});

const CONTROLS = "a, button, input, select, [role=button], [role=slider], [role=switch], [role=link]";

/** The card under the pointer, if a click here would be a click on the card and not on a control inside it. */
function liveCard(event) {
  let whole = false;
  for (const el of event.composedPath()) {
    if (!(el instanceof Element)) continue;
    // a button card calls itself a button even when it does nothing, but then it cannot be focused
    if (el.localName === "ha-card") return whole || el.matches("[role=button][tabindex], .action, .clickable") ? el : null;
    // the icon of a tile has such a part too, with one more class
    if (el.matches(".background[role=button]:not(.container)")) whole = true;
    else if (el.matches(CONTROLS)) return null;
  }
  return null;
}

function mark(name) {
  let current = null;
  return (card) => {
    if (card === current) return;
    current?.removeAttribute(name);
    card?.setAttribute(name, "");
    current = card;
  };
}
const hover = mark("data-mozok-hover");
const press = mark("data-mozok-press");
const on = (names, listener) => names.forEach((n) => window.addEventListener(n, listener, { capture: true, passive: true }));
on(["pointerover"], (e) => hover(e.pointerType === "mouse" ? liveCard(e) : null));
on(["pointerdown"], (e) => press(e.button === 0 ? liveCard(e) : null));
on(["pointerup", "pointercancel", "dragstart", "blur"], () => press(null));
document.documentElement.addEventListener("pointerleave", () => hover(null));
