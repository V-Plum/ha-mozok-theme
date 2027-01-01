# Mozok tokens in Home Assistant

Source: `app/src/app.css` of [Mozok](https://github.com/V-Plum/mozok), commit `f7c80b8`. The values live in
`scripts/mozok_theme/tokens.py`, the mapping in `scripts/mozok_theme/mapping.py`. Variable names were checked
against Home Assistant frontend `20261125.7` (Core 2026.12.4).

| Mozok | Light | Dark | Home Assistant |
|---|---|---|---|
| `--accent` | `#337ab0` | `#7fc5ff` | `primary-color`, `accent-color`, `info-color`, solid buttons, active states |
| `--on-accent` | `#ffffff` | `#0b1014` | `text-primary-color`, `ha-color-on-primary-loud` |
| `--ok` | `#2a9754` | `#62d286` | `success-color`, `green-color`, green palette |
| `--warn` | `#cb7f00` | `#f2af48` | `warning-color`, `orange-color`, `amber-color`, orange palette |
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
- **"On" is the accent, not amber.** In Mozok a saturated colour means state, selection or action, and amber
  always means "attention". A lamp with its own colour still shows that colour.
- **Links are a shade darker than the accent in the light mode** (`#2971a7`): the accent itself is 4.3:1 on
  the window background, text needs 4.5:1.
- **Own palettes instead of Home Assistant's formula.** The formula scales lightness from zero, so the darkest
  steps turn black and the quiet background of alerts disappears in the dark mode.
- **Energy dashboard colours are left alone.** Their meaning (solar, grid, gas) is a Home Assistant convention.
