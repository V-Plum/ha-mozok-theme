# Mozok Theme for Home Assistant

A Home Assistant theme that follows the look of [Mozok](https://github.com/V-Plum/mozok) ("Quiet Glass"):
the same colours, corner radii, transparency, visual elements and, where Home Assistant allows it, motion.

**Status:** just started, there is no theme file to install yet.

## Goals

- Light and dark modes built from the Mozok design tokens.
- Layered glass: sidebar, cards and dialogs differ by opacity, not by borders.
- Saturated colour only for state, selection and actions.
- Short, calm motion that respects the system "reduce motion" setting.
- Appearance only: dashboards keep their layout and names.

## Approach

1. **Base** - a plain theme file (`themes/mozok.yaml`) that needs no extra modules.
2. **Extras** - the glow behind the glass, the floating sidebar and animations, which theme variables alone
   cannot do. The base must stay usable without them.

## Source of the style

In the Mozok repository: `app/src/app.css` (tokens) and `docs/DESIGN.md` (rules). When they disagree, `app.css` wins.

## License

[MIT](LICENSE). It covers this theme only; Mozok itself has its own license.
