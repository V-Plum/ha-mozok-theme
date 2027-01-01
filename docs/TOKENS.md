# Mozok tokens in Home Assistant

Source: `app/src/app.css` of [Mozok](https://github.com/V-Plum/mozok), commit `f7c80b8`. The values live in
`scripts/mozok_theme/tokens.py`, the mapping in `scripts/mozok_theme/mapping.py`. Variable names were checked
against Home Assistant frontend `20261125.7` (Core 2026.12.4).

| Mozok | Light | Dark | Home Assistant |
|---|---|---|---|
| `--accent` | `#337ab0` | `#7fc5ff` | `primary-color`, `accent-color`, `info-color`, solid buttons, active states |
| `--on-accent` | `#ffffff` | `#0b1014` | `text-primary-color`, `ha-color-on-primary-loud` |
| `--ok` | `#2a9754` | `#62d286` | `success-color`, `green-color`, green palette |
| `--warn` | `#cb7f00` | `#f2af48` | `warning-color`, `orange-color`, orange palette |
| `--crit` | `#d73240` | `#ff6367` | `error-color`, `red-color`, red palette |
| `--unknown` | | | `mozok-unknown`, `grey-color`, inactive state |
| `--viz-1 / 2 / 3` | `#257de0` `#f47230` `#00b894` | `#338ced` `#e76624` `#00a888` | `graph-color-1…3`, `blue-`, `deep-orange-`, `teal-color` |
| `--base` | `#f6f7fa` | `#0c0e10` | `primary-background-color` |
| `--surface`, card layer | `#fbfcfd` | `#191d20` | `card-background-color` |
| `--surface`, dialog layer | `#fefefe` | `#252a2e` | `ha-dialog-surface-background` |
| `--text`, `--muted`, `--faint` | | | `primary-`, `secondary-`, `disabled-text-color` |
| `--line` | | | `divider-color`, `ha-card-border-color` |

## Decisions

- **Hex, not `oklch()`.** Home Assistant makes `--rgb-*` variables only from hex values and reads chart colours
  as hex or `rgb()`. The build converts the tokens.
- **Solid surfaces for now.** Card and dialog colours are the Mozok glass already mixed with the window colour.
  Real transparency and blur come with HMT-5; these values stay as the version without transparency.
- **"On" is the accent, not amber.** In Mozok a saturated colour means state, selection or action, and the
  warning colour means "attention". A lamp with its own colour still shows that colour. Climate modes, weather
  and alarm states keep their own colours.
- **`amber-color` is not a Mozok token.** Home Assistant uses it for the sun, sunny weather and a marginal
  signal. It is yellower than the warning colour, so a sunny day does not look like a problem.
- **Links in the light mode.** The accent is 4.3:1 on the window background, text should have 4.5:1. Links in
  markdown have their own variable and are a shade darker; all other links use `primary-color`, which stays
  exactly as in Mozok.
- **Own palettes instead of Home Assistant's formula.** The formula scales lightness from zero, so the darkest
  steps turn black and the quiet background of alerts disappears in the dark mode.
- **Text on solid state buttons** is black or white, whichever is easier to read. Mozok itself has white on
  red in the dark mode.
- **Energy dashboard colours are left alone.** Their meaning (solar, grid, gas) is a Home Assistant convention.

## Known limitations

Home Assistant hardcodes white on top of the accent in a few places (the slider handle, the lock management
dialogs of Matter and Z-Wave, the map overview). On the light accent of the dark mode it is hard to see, and
theme variables cannot change it.
