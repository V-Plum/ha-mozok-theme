# Mozok Theme for Home Assistant

A Home Assistant theme that follows the look of [Mozok](https://github.com/V-Plum/mozok) ("Quiet Glass"):
the same colours, corner radii, transparency, visual elements and, where Home Assistant allows it, motion.

**Status:** in development. `themes/mozok.yaml` has these themes, each with light and dark modes: **Mozok** (glass),
**Mozok Solid** (the same without transparency and blur, for slower devices) and Mozok in the other accents of the app:
**Teal, Violet, Crimson, Green**. No release yet.

## Goals

- Light and dark modes built from the Mozok design tokens.
- Layered glass: sidebar, cards and dialogs differ by opacity, not by borders.
- Saturated colour only for state, selection and actions.
- Short, calm motion that respects the system "reduce motion" setting.
- Dashboards keep their layout and names. The theme file changes appearance only; the optional module also changes
  how sliders read a touch, see [What the module changes besides the look](#what-the-module-changes-besides-the-look).

## Approach

1. **Base** - a plain theme file (`themes/mozok.yaml`) that needs no extra modules.
2. **Extras** - the floating sidebar, light that reacts and animations, which theme variables alone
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

## What the module changes besides the look

**Sliders read the pointer differently.** The handle is a dot that travels between the centres of the two round ends of
a slider, so the module maps the pointer to that shorter way: the value you get is the one whose dot is under your
finger. This concerns every slider of Home Assistant that is drawn this way: brightness, covers, volume, fan speed.
Near the ends the same touch gives a slightly different value than without the module, in the middle it gives the same
one. 0 % and 100 % can be reached as before, and the range is never exceeded. `tests/slider.test.mjs` covers this.

Nothing else changes values, and the module never calls an action or sends anything anywhere. Without the module, in
another theme or in an old browser, sliders work in Home Assistant's own way.

## Supported versions

The theme file sets variables the frontend reads; some are newer than others, and an older version ignores the ones it does not
know (2026.10 has no glow behind the page). The module adds styles to
the inside of Home Assistant's components and wraps a few of their methods. If a name changes, that part goes back to its standard
look. Names are compared with the source of the frontend:

| Home Assistant | Frontend | Module |
|---|---|---|
| 2026.12 | 20261125.7 | everything; this is the version the theme is made with |
| 2026.11 | 20261028.4 | all but six places, among them the dialog for a new integration, to-do lists and rows of the media browser |
| 2026.10 and older | | not supported: about twenty places keep the standard look |

The comparison runs every week against the latest release and the development version of the frontend. It finds renamed
components, classes, parts, attributes, variables and methods. It does not see changes in how a part is built or looks, nor the
insides of Web Awesome, the library under dialogs, menus and tabs.

## Accessibility

No claim of full WCAG conformance. Ordinary text has at least 4.5:1 (level AA) everywhere, also over the glow, and the build checks it.
Some colours are kept exactly as in Mozok and are below that: links and other text in the accent have 4.3:1 on the
light page and about 3.5:1 over its brightest spot; icons of states go down to 2.85:1 there, where AA asks for 3:1. Text on tonal buttons under the mouse goes down to
about 4.2:1 over that spot in the dark mode.
Movement stops when the system asks for reduced motion.

## Development

`themes/mozok.yaml` and `www/mozok-theme.js` are generated, do not edit them by hand. The parts of the module are in `module/`.

```
python scripts/build.py             # build both files and check the contrast
python scripts/build.py --check     # only check that they are up to date
python scripts/preview.py <folder>  # screenshots on the public Home Assistant demo
python scripts/source.py           # compare the tokens with the current Mozok
node --test tests/*.test.mjs       # sliders; with FRONTEND=<checkout of the frontend> also the names the module needs
```

`preview.py` needs Chrome and the Python packages `pyyaml` and `websockets`; `build.py` and `source.py` need only Python.
Pull requests and pushes to `main` run `build.py --check` and the tests, pull requests also compare the names with the frontend
the theme is made with. The weekly run takes the latest and the development version instead, and the current Mozok tokens.

How the tokens map to Home Assistant variables, and why: [docs/TOKENS.md](docs/TOKENS.md).

## License

[MIT](LICENSE). It covers this theme only; Mozok itself has its own license.
