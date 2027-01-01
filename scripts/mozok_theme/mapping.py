"""Mozok token -> Home Assistant variable. The reasons are in docs/TOKENS.md."""
from .color import blend, contrast, oklch, palette, rgba

# The same in both modes: references only, so they follow the mode's colours.
COMMON = {
    "State: colour means state, selection or action": {
        "state-active-color": "var(--primary-color)",
        "state-inactive-color": "var(--mozok-unknown)",
        "state-unavailable-color": "var(--disabled-text-color)",
        "state-light-active-color": "var(--primary-color)",
        "state-switch-active-color": "var(--primary-color)",
        "state-binary_sensor-active-color": "var(--primary-color)",
        "state-cover-active-color": "var(--primary-color)",
        "state-fan-active-color": "var(--primary-color)",
        "state-media_player-active-color": "var(--primary-color)",
        "state-valve-active-color": "var(--primary-color)",
        "state-humidifier-on-color": "var(--primary-color)",
        "state-vacuum-active-color": "var(--primary-color)",
        "state-lawn_mower-active-color": "var(--primary-color)",
        "state-person-active-color": "var(--primary-color)",
        "state-device_tracker-active-color": "var(--primary-color)",
        # orange by default, which is "attention" here
        "state-climate-dry-color": "var(--teal-color)",
        "state-icon-color": "var(--secondary-text-color)",
        "history-unknown-color": "var(--mozok-unknown)",
    },
    "Header and sidebar": {
        "app-header-text-color": "var(--primary-text-color)",
        "app-header-border-bottom": "1px solid var(--divider-color)",
        "sidebar-background-color": "var(--card-background-color)",
        "sidebar-text-color": "var(--primary-text-color)",
        "sidebar-icon-color": "var(--secondary-text-color)",
        "sidebar-selected-icon-color": "var(--primary-color)",
    },
    "Accent buttons": {
        "ha-color-fill-primary-loud-resting": "var(--primary-color)",
        "ha-color-fill-primary-loud-active": "var(--primary-color)",
        "ha-color-on-primary-loud": "var(--text-primary-color)",
        "ha-color-focus": "var(--primary-color)",
    },
}

# Lightness of Home Assistant's neutral steps, re-tinted to Mozok's cool grey.
NEUTRAL_L = {5: .20, 10: .25, 20: .33, 30: .41, 40: .50, 50: .58, 60: .67, 70: .75, 80: .85, 90: .93, 95: .965}


def mode(t: dict, dark: bool) -> dict[str, dict[str, str]]:
    """Sections of variables for one mode."""
    accent, ok, warn, crit, unknown = (oklch(*t[k]) for k in ("accent", "ok", "warn", "crit", "unknown"))
    card = blend(t["surface"], t["a2"], t["base"])
    raised = blend(f"#{'ffffff' if dark else '141e32'}", 0.06 if dark else 0.05, card)
    l, c, h = t["accent"]
    ink = t["ink"]
    v1, v2, v3 = t["viz"]
    l_viz = 0.7 if dark else 0.56
    loud = {}
    for name, key in (("danger", "crit"), ("warning", "warn"), ("success", "ok")):
        colour = oklch(*t[key])
        loud[f"ha-color-fill-{name}-loud-resting"] = colour
        loud[f"ha-color-fill-{name}-loud-active"] = colour
        loud[f"ha-color-fill-{name}-loud-hover"] = oklch(t[key][0] + (0.04 if dark else -0.04), *t[key][1:])
        loud[f"ha-color-on-{name}-loud"] = max(("#ffffff", "#0b1014"), key=lambda ink_: contrast(ink_, colour))
    return {
        "Accent": {
            "primary-color": accent,
            "text-primary-color": t["on_accent"],
            "light-primary-color": blend(accent, 0.24, card),
            "text-light-primary-color": t["text"],
            "dark-primary-color": oklch(l - 0.08, c, h),
            "accent-color": accent,
            "text-accent-color": t["on_accent"],
            # plain and filled buttons: palette steps give a second, duller blue in the dark mode
            "ha-color-on-primary-normal": accent if dark else oklch(l - 0.09, c, h),
            "ha-color-on-primary-quiet": accent if dark else oklch(l - 0.06, c, h),
            "ha-color-fill-primary-loud-hover": oklch(l + (0.04 if dark else -0.04), c, h),
            # chosen rows, tonal buttons: a veil of the accent, as in Mozok, instead of a palette step (navy when dark)
            **{f"ha-color-fill-primary-{kind}-{state}": rgba(accent, alpha) for kind, state, alpha in (
                ("quiet", "resting", 0.1), ("quiet", "hover", 0.15), ("quiet", "active", 0.1),
                ("normal", "resting", 0.15), ("normal", "hover", 0.21), ("normal", "active", 0.15))},
        },
        "State": {
            "success-color": ok,
            "warning-color": warn,
            "error-color": crit,
            "info-color": accent,
            "mozok-unknown": unknown,
            "green-color": ok,
            "orange-color": warn,
            # sun, sunny weather, "marginal" signal: yellower than the warning, so the two stay apart
            "amber-color": oklch(*t["amber"]),
            "red-color": crit,
            "blue-color": v1,
            "teal-color": v3,
            "deep-orange-color": v2,
            "grey-color": unknown,
        },
        "Text": {
            "primary-text-color": t["text"],
            "secondary-text-color": t["muted"],
            "disabled-text-color": t["faint"],
            "ha-color-text-primary": t["text"],
            "ha-color-text-secondary": t["muted"],
            "ha-color-text-disabled": t["faint"],
            # the light accent is 4.3:1 on the window; markdown is the only place with its own link colour
            "markdown-link-color": accent if dark else oklch(l - 0.03, c, h),
        },
        "Surfaces: window, card, dialog": {
            "primary-background-color": t["base"],
            "secondary-background-color": raised,
            "card-background-color": card,
            "clear-background-color": t["base"],
            "ha-color-surface-default": card,
            "ha-color-surface-low": t["base"],
            "mdc-dialog-scrim-color": t["scrim"],
        },
        "Lines and fields": {
            "divider-color": t["line"],
            "outline-color": f"rgba({ink}, 0.14)",
            "ha-card-border-color": t["line"],
            "scrollbar-thumb-color": f"rgba({ink}, 0.2)",
            "slider-track-color": f"rgba({ink}, 0.14)",
            "input-fill-color": t["hover"],
            # sticky, rows scroll under it: has to be opaque
            "table-header-background-color": raised,
            "input-ink-color": t["text"],
            "input-label-ink-color": t["muted"],
            "input-dropdown-icon-color": t["muted"],
            "input-idle-line-color": f"rgba({ink}, 0.3)",
            # the state under the name of a tile: quieter than the name
            "ha-tile-info-secondary-color": t["muted"],
            "ha-color-form-background": raised,
            "ha-color-form-background-hover": blend(t["text"], 0.05, raised),
            # for the module only: Home Assistant paints its field colour in layers, a translucent one gives stripes
            "mozok-field-fill": t["hover"],
            # menus lie on top of cards and dialogs, so when dark they are lighter than both
            "mozok-menu-background": blend(t["text"], 0.06, t["surface"]) if dark else t["surface"],
            "mozok-field-fill-hover": f"rgba({ink}, {0.1 if dark else 0.08})",
        },
        "Charts: the first three series are the ones Mozok uses": {
            "graph-color-1": v1,
            "graph-color-2": v2,
            "graph-color-3": v3,
        },
        "Energy: the same colours for sources, and as calm ones for the rest": {
            "energy-grid-consumption-color": v1,
            "energy-grid-return-color": oklch(l_viz, 0.13, 300),
            "energy-solar-color": warn,
            "energy-battery-out-color": v3,
            "energy-battery-in-color": oklch(l_viz, 0.14, 350),
            "energy-non-fossil-color": ok,
            "energy-gas-color": v2,
            "energy-water-color": oklch(l_viz, 0.1, 215),
        },
        "Solid state buttons": loud,
        "Palettes": {
            **{f"ha-color-{n}-{s:02}": x
               for n, k in (("primary", "accent"), ("green", "ok"), ("orange", "warn"), ("red", "crit"))
               for s, x in palette(*t[k][1:]).items()},
            **{f"ha-color-neutral-{s:02}": oklch(x, 0.012, 255) for s, x in NEUTRAL_L.items()},
        },
    }
