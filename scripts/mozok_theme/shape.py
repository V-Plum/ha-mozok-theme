"""Corner radii and fonts: the same in both modes and in both variants."""

SHAPE = {
    "Switches on www/mozok-theme.js, the optional module": {"mozok-module": "1"},
    "Shape: cards 22, dialogs 28, small things 12, controls are pills": {
        "ha-card-border-radius": "22px",
        "ha-dialog-border-radius": "28px",
        "ha-bottom-sheet-border-radius": "28px",
        "ha-card-features-border-radius": "var(--ha-border-radius-pill)",
        "ha-bar-border-radius": "var(--ha-border-radius-pill)",
        "ha-border-radius-md": "12px",
        "ha-border-radius-lg": "14px",
        "ha-border-radius-xl": "18px",
        "ha-border-radius-2xl": "22px",
        "ha-border-radius-3xl": "28px",
        # only the big switches, sliders and buttons of the "more info" dialogs use this step
        "ha-border-radius-6xl": "var(--ha-border-radius-pill)",
    },
    "Font: the system one, as in Mozok": {
        "ha-font-family-body": "'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif",
        "ha-font-family-heading": "'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif",
        "ha-card-header-font-family": "var(--ha-font-family-heading)",
        "ha-card-header-font-size": "var(--ha-font-size-xl)",
    },
}
