# Mozok Theme for Home Assistant

**English** | [Українська](README.uk.md)

Quiet glass for Home Assistant: layered translucent surfaces, round shapes, colour only where it means something, and light
that shows what is on. It follows the look of the app [Mozok](https://github.com/V-Plum/mozok).

![Cards arrive, light follows the mouse, a lamp goes on and its dialog grows out of the card](docs/images/motion.webp)

| Dark | Light |
|---|---|
| ![Dashboard in the dark mode](docs/images/dark.webp) | ![Dashboard in the light mode](docs/images/light.webp) |
| ![Energy dashboard](docs/images/energy.webp) | ![Dialog of a lamp](docs/images/dialog.webp) |

<img src="docs/images/phone.webp" width="300" alt="Dashboard on a phone"> <img src="docs/images/menu.webp" width="300" alt="Sidebar on a phone">

All pictures show the public demo of Home Assistant, with the theme file and the optional module.

## What you get

**Six themes**, each with light and dark modes: **Mozok** (glass), **Mozok Solid** (the same without transparency and blur, for
slower devices) and Mozok in the accents **Teal, Violet, Crimson, Green**.

The project has two parts. *Mozok Solid* keeps the shapes, but none of the light and the living background.

| | Theme file | Optional module |
|---|---|---|
| Colours, glass, radii, the glow behind the page | yes | |
| Floating sidebar, round fields, sliders, menus and gauges | | yes |
| Calm charts; average, minimum and maximum in different colours | | yes |
| Light: lamps light their tiles, edges of cards light up near the mouse, a reading that changes lights up | | yes |
| The background follows the sun and turns red during an alarm, fans turn, dialogs grow out of their card | | yes |

Dashboards keep their layout and names. Movement is short and stops when the system asks for reduced motion.

<!-- ha-marketplace:exclude-start -->
## Installation

### Theme

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=V-Plum&repository=ha-mozok-theme&category=theme)

The button adds this repository to your Marketplace, where you can install it and get updates. It needs Home Assistant 2026.11 or
later and a GitHub account connected to the Marketplace.

By hand: copy `mozok.yaml` from the [latest release](https://github.com/V-Plum/ha-mozok-theme/releases/latest) to the `themes`
folder of your configuration and run the action `frontend.reload_themes`.
<!-- ha-marketplace:exclude-end -->

## After installing

Choose **Mozok** in your user profile. If it is not in the list, `configuration.yaml` lacks the line
`themes:` under `frontend:`. Add it there and restart; there must be only one `frontend:` in the file:

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

### Module (optional)

The Marketplace takes one type of content per repository, so the module has [its own](https://github.com/V-Plum/ha-mozok-theme-module):

[![Open your Home Assistant instance and open the module in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=V-Plum&repository=ha-mozok-theme-module&category=plugin)

After installing it, reload the page; on a phone close the app and open it again. The module then
loads with the first dashboard; to have it on every page from the start, use the loader described below instead.

If you added the module by hand before, remove that copy first, because the copy that loads first wins: the resource, or the line
in `configuration.yaml` followed by a restart of Home Assistant, and the files in `www`.

By hand, instead of the Marketplace:

1. Copy `mozok-theme.js` from the [latest release](https://github.com/V-Plum/ha-mozok-theme/releases/latest) to the `www` folder
   of your configuration. If that folder is new, restart Home Assistant.
2. Add `/local/mozok-theme.js` as a *JavaScript module* in Settings > Dashboards > Resources (three dots, top right).
   Reload the page; on a phone close the app and open it again.

Resources load with the first dashboard. To have the module on every page from the start, and new versions of it without changing
anything, copy `mozok-theme-loader.js` too and, instead of step 2, add it under the `frontend:` you
already have in `configuration.yaml`. This needs one restart:

```yaml
frontend:
  themes: !include_dir_merge_named themes
  extra_module_url:
    - /local/mozok-theme-loader.js?v=1  # raise the number if this file itself ever changes
```

To remove the module, uninstall it in the Marketplace, or delete the resource, or delete that line and restart Home Assistant.
What stays is the theme file alone, and sliders work in Home Assistant's own way again.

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
python scripts/compare.py <old checkout> <folder>  # what looks different from another version
python scripts/film.py docs/images/motion.webp     # the film above
python scripts/source.py           # compare the tokens with the current Mozok
node --test tests/*.test.mjs       # sliders; with FRONTEND=<checkout of the frontend> also the names the module needs
```

`preview.py`, `compare.py` and `film.py` need Chrome and the Python packages `pyyaml`, `websockets` and, except the first, `pillow`; `build.py` and `source.py` need only Python.
Pull requests and pushes to `main` run `build.py --check` and the tests, pull requests also compare the names with the frontend
the theme is made with. The weekly run takes the latest and the development version instead, and the current Mozok tokens.

Pull requests that change the look get pictures of every page that differs, drawn with the old and the new version at the
same time. A release is a tag: add a section to [CHANGELOG.md](CHANGELOG.md), then push `v1.2.3`.
After that, run the *Release* workflow of [ha-mozok-theme-module](https://github.com/V-Plum/ha-mozok-theme-module) with the
same tag: it publishes the module there.

How the tokens map to Home Assistant variables, and why: [docs/TOKENS.md](docs/TOKENS.md).

The style comes from the Mozok repository: `app/src/app.css` (tokens) and `docs/DESIGN.md` (rules). When they disagree, `app.css` wins.

## License

[MIT](LICENSE). It covers this theme only; Mozok itself has its own license.
