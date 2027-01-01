# Mozok Theme for Home Assistant

A Home Assistant theme that follows the look of [Mozok](https://github.com/V-Plum/mozok) ("Quiet Glass"):
the same colours, corner radii, transparency, visual elements and, where Home Assistant allows it, motion.

**Status:** in development. `themes/mozok.yaml` has these themes, each with light and dark modes: **Mozok** (glass),
**Mozok Solid** (the same without transparency and blur, for slower devices) and Mozok in the other accents of the app:
**Teal, Violet, Crimson, Amber, Green**. No release yet.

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

## Installation

1. Copy `themes/mozok.yaml` to the `themes` folder of your Home Assistant configuration and run the action
   `frontend.reload_themes`. The configuration needs `frontend: themes: !include_dir_merge_named themes`.
2. Optional, for the floating sidebar, nicer fields, menus, sliders and gauges, movement, and the right font in dialogs: copy `www/mozok-theme.js` to `www`, then add
   `/local/mozok-theme.js` as a *JavaScript module* in Settings > Dashboards > Resources.
   Resources load with the first dashboard. To have the module on every page from the start, also copy
   `www/mozok-theme-loader.js` and add it to `configuration.yaml` (needs one restart; later updates of the theme do not):

   ```yaml
   frontend:
     extra_module_url:
       - /local/mozok-theme-loader.js?v=1  # raise the number if this file itself ever changes
   ```
3. Choose **Mozok** in your user profile.

## Development

`themes/mozok.yaml` and `www/mozok-theme.js` are generated, do not edit them by hand. The parts of the module are in `module/`.

```
python scripts/build.py             # build both files and check the contrast
python scripts/build.py --check     # only check that they are up to date
python scripts/preview.py <folder>  # screenshots on the public Home Assistant demo
```

`preview.py` needs Chrome and the Python packages `pyyaml` and `websockets`; `build.py` needs only Python.

How the tokens map to Home Assistant variables, and why: [docs/TOKENS.md](docs/TOKENS.md).

## License

[MIT](LICENSE). It covers this theme only; Mozok itself has its own license.
