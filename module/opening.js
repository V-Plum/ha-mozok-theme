// Cards arrive one after another; a dialog grows out of the card that opened it and goes back there.
const inTurn = (selector) => Array.from({ length: 11 }, (_, i) =>
  `${selector}:nth-child(${i === 10 ? "n + 11" : i + 1}) { animation-delay: ${i * 30}ms; }`).join("\n");
const ARRIVE = `@keyframes mozok-arrive { from { opacity: 0; translate: 0 14px; } }`;
const opening = moving(glowing({
  "hui-grid-section": `
    .container:not(.edit-mode) > .card { animation: mozok-arrive 380ms ${EASE} backwards; }
    ${inTurn(".container:not(.edit-mode) > .card")}
    ${ARRIVE}`,
  "hui-masonry-view": `
    .column > * { animation: mozok-arrive 380ms ${EASE} backwards; }
    ${inTurn(".column > *")}
    ${ARRIVE}`,
  "wa-dialog": `
    .dialog.show { animation: mozok-grow 300ms ${EASE}; }
    .dialog.hide { animation: mozok-grow 200ms ease-in reverse; }
    @keyframes mozok-grow { from { opacity: 0; translate: var(--mozok-from-x, 0) var(--mozok-from-y, 10px); scale: var(--mozok-from-size, 0.97); } }`,
}));

let pressed = null;
on(["click"], (e) => {
  const el = e.composedPath().find((n) => n.localName === "ha-card");
  const box = el?.getBoundingClientRect();
  pressed = { at: Date.now(), x: box ? box.left + box.width / 2 : e.clientX, y: box ? box.top + box.height / 2 : e.clientY };
});
const grow = () => {
  const from = pressed && Date.now() - pressed.at < 800 && (pressed.x || pressed.y) ? pressed : null;  // not for the keyboard
  root.style.setProperty("--mozok-from-x", from ? `${Math.round(from.x - innerWidth / 2)}px` : "");
  root.style.setProperty("--mozok-from-y", from ? `${Math.round(from.y - innerHeight * 0.4)}px` : "");
  root.style.setProperty("--mozok-from-size", from ? "0.3" : "");
};
on(["hass-more-info", "show-dialog"], grow);
