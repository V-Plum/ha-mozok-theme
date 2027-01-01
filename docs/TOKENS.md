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
| `--a2`, `--a3` (card, dialog) | 0.6, 0.9 | 0.46, 0.88 | `ha-card-background`, `ha-dialog-surface-background` |
| `--a0` (window) | 0.62 | 0.72 | `app-header-background-color` |
| `--blur` 32px, saturate 1.5 | | | `ha-card-`, `ha-dialog-surface-`, `app-header-backdrop-filter` |
| `--edge`, `--shadow`, `--shadow-l` | | | `ha-card-box-shadow`, `dialog-box-shadow` |
| `--glow` and `body::before` | 0.22 | 0.3 | `ha-panel-background` |
| `--r-m`, `--r-l` | 22px, 28px | | `ha-card-border-radius`, `ha-dialog-border-radius` |
| pills | 999px | | `ha-card-features-border-radius`, `ha-border-radius-6xl` (big controls in dialogs); buttons are pills in Home Assistant already |

## Decisions

- **Hex, not `oklch()`.** Home Assistant makes `--rgb-*` variables only from hex values and reads chart colours
  as hex or `rgb()`. The build converts the tokens.
- **Two themes.** *Mozok* is the glass. *Mozok Solid* has the same layers mixed with the window colour, without
  transparency, blur and glow: Mozok has the same switch, and blur can be heavy for a wall tablet.
- **`card-background-color` stays solid in both.** Menus, tables and the sidebar use it, and they lie on top of
  other content. Only `ha-card-background` is translucent: cards, badges and a few panes inside them.
- **The glow is `ha-panel-background`**, so it is behind every page, not only dashboards. A dashboard with its
  own background keeps it.
- **The scrim is a colour, as in Mozok,** instead of the `brightness()` filter Home Assistant uses by default.
- **"On" is the accent, not amber.** In Mozok a saturated colour means state, selection or action, and the
  warning colour means "attention". A lamp with its own colour still shows that colour. Climate modes, weather
  and alarm states keep their own colours.
- **`amber-color` is not a Mozok token.** Home Assistant uses it for the sun, sunny weather and a marginal
  signal. It is yellower than the warning colour, so a sunny day does not look like a problem.
- **Accents.** Four of the five other accents of Mozok are themes of their own ("Mozok Teal" and so on): Home Assistant has no
  setting a theme could read. Teal and green are 0.025 darker than in Mozok when light, or white text on them would be
  below 4.5:1. Colours of states and charts are the same in all of them.
  *Amber* is left out: in the dark mode it is `#efaf6f` next to the warning `#f2af48`, and a lamp that is on would look
  like a problem. Its warning colour cannot move away either, yellow (sunny) is on one side and red on the other. The
  build now demands a distance of 10 (OKLab, times 100) between an accent and the warning and critical colours; Amber had 3.7.
  *Green* is close to the success colour (4.7 in the dark mode). It stays: "on" and "fine" do not contradict each other.
- **Links in the light mode.** The accent is 4.3:1 on the window background, text should have 4.5:1. Links in
  markdown have their own variable and are a shade darker; all other links use `primary-color`, which stays
  exactly as in Mozok. Over the brightest point of the glow the accent drops to about 3.5:1 and links to 4:1;
  ordinary text stays above 4.5:1 everywhere.
- **Own palettes instead of Home Assistant's formula.** The formula scales lightness from zero, so the darkest
  steps turn black and the quiet background of alerts disappears in the dark mode.
- **Text on solid state buttons** is black or white, whichever is easier to read. Mozok itself has white on
  red in the dark mode.
- **Energy dashboard colours are our own, their meaning is not.** Solar, grid, gas, water and battery stay easy to tell
  apart, in tones of the Mozok chart and state colours: solar is the warning yellow, gas the orange and the grid the blue
  of the charts, low-carbon the green of success.

## The optional module

`www/mozok-theme.js` covers what variables cannot reach. It adds style sheets to Home Assistant's own components
and works only where a Mozok theme sets `--mozok-module: 1`. A card or view with another theme inside a page with
Mozok keeps these styles; with Mozok on a single view only, dialogs keep the look of the theme of the page.

- **Fields** (number, text, list, date, time): radius 12, a quiet surface with a hairline instead of the line
  below, 40 px high, 48 px with a label; lists are always 48 px. Search fields and text areas are not covered.
  Their translucent surface is `--mozok-field-fill`: Home Assistant paints `--ha-color-form-background` in layers,
  so that one has to stay opaque.
- **Date with time** fits into its card. Home Assistant 2026.12 lets it stick out by about 35 px in a 381 px
  wide card with the default theme too.
- **Sliders**: the filled part is as round as the slider, its handle is a dot in the centre of the round end,
  so at zero a full circle remains. The dot stays under the finger: for this the module changes **how the slider turns the
  pointer into a value**, see the README. It is the only change beyond the look.
- **Big switches**: the knob is quiet while off. **Players** without a cover look like other cards.
- **Gauges**: a thinner scale, 8 instead of 12, with round ends. The end of a value without a needle is round too and reaches half a stroke further.
- **Button card**: side margins for the name, two lines at most. **Row of buttons**: 40 px high, a circle when there is no name.
- **Links** in Markdown and in the link row react to the pointer.
- **Alerts and code blocks**: radius 12 instead of 4. **Maps** in dialogs: radius 16.
- **Activity**: rows are rounded and do not touch the edges of the card; the list ends under the date on top.
- **Time fields**: the colon stands at the height of the digits, with and without labels.
- **Menus** are lighter than what lies below them; the chosen row and the one under the pointer are rounded patches.
  Rows of settings lists get such a patch under the pointer too, 4 px away from the edges of the card.
- **Header**: part of the page, without a fill or a line. Dashboards scroll under it, there it turns into glass that
  fades out; other pages get a soft line once they are scrolled. Search fields that stay in place work the same way.
- **Sidebar**: a floating pane of glass, 8 px wider than the standard one; the current page is a round mark in the accent.
  It has no blur of its own: partial repaints left stripes. It is denser than a card instead.
- **Cards that do something** get brighter under the mouse and slightly smaller while pressed. Controls inside a card
  do not press the card.
- **Movement**: switches end with a small swing, views and dialogs appear softly.
- **Attention**: alert cards, error messages, a triggered alarm and a jammed lock breathe slowly. They are the only ones to ask for attention.
- **Glow**: what is on, measured or alarming glows in its own colour; a lamp lights its tile the more the brighter it is.
- **Charts**: the font of the theme, quiet labels, only level lines, a soft fill under a single line, solid bars. Average,
  maximum and minimum of one sensor get the three chart colours instead of three shades of one; with several sensors
  the colour says which sensor.
- **Energy card**: lines and circles with a flow glow, lines without one step back.
- **The home is alive**: the glow behind the glass follows the sun and turns red while an alarm is triggered; a reading that
  changes lights up briefly, at most every 30 seconds; the icon of a running fan turns, faster at a higher speed; a tile
  that heats or cools breathes four times and then stays lit.
- **Light under the mouse**: the edge of a card lights up near the pointer, a press spreads light from the finger.
- **Opening**: cards arrive one after another, a dialog grows out of the card that opened it.
- **Dialogs** use the font of the theme.

*Mozok Solid* has the shapes and the calm movement, but none of the light: nothing glows but the mark of the current page in the sidebar, no turning fans, no lit
readings, edges or climate tiles, and no cards and dialogs that arrive from somewhere.

With reduced motion switched on in the system nothing of this moves; an alarm keeps its steady tint.

The file is built from the parts in `module/` by `scripts/build.py`.

An own module rather than card-mod or UIX: nothing else to install, and the styles are applied once per component
type. Some effects need more: tiles, gauges and readings are looked at when they update, the sun every 4 seconds, the
pointer once per frame, and after a change of page the document is searched twice for components made earlier. The price is that it depends on the inner names of Home
Assistant's components. If one is renamed, that element goes back to its standard look and nothing breaks.

## Known limitations

Without the module charts and dialogs keep Roboto: the page and the chart component name that font
directly, not through a variable. Table digits (`tabular-nums`) and heading weights have no variables either.

Only in *Mozok*, because of the glass:

- The full-screen button of a code editor that sits in a card (developer tools, app settings) fills the card,
  not the screen: an element with a blurred backdrop holds its fixed children. The blur stays, because without
  it cards are hard to read on a dashboard with a picture behind.
- In the trace graph of an automation the connecting lines are visible through the nodes.

*Mozok Solid* has neither.

Without the module the sidebar keeps its standard shape: the floating one of Mozok needs more than theme variables.

Home Assistant hardcodes white on top of the accent in a few places (the slider handle, the lock management
dialogs of Matter and Z-Wave, the map overview). On the light accent of the dark mode it is hard to see, and
theme variables cannot change it.
