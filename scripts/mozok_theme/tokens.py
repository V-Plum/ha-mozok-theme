"""Mozok design tokens, copied from app/src/app.css of V-Plum/mozok (commit f7c80b8).

OKLCH triples stay as in the source; the build turns them into hex, because Home Assistant
derives --rgb-* variables and palettes from hex values only.
"""

HUE = 245
# the other accents Mozok offers in its settings (lib/prefs.svelte.ts): every one is a theme of its own here
ACCENTS = {"Teal": 178, "Violet": 295, "Crimson": 5, "Green": 145}
LEFT_OUT = {"Amber": 65}  # almost the warning colour: a lamp that is on would look like a problem
BLUR = "blur(32px) saturate(1.5)"

LIGHT = {
    "accent": (0.56, 0.11, HUE),
    "on_accent": "#ffffff",
    "ok": (0.6, 0.14, 152),
    "warn": (0.66, 0.15, 70),
    "amber": (0.65, 0.135, 92),  # not a Mozok token, see docs/TOKENS.md
    "crit": (0.58, 0.2, 22),
    "unknown": (0.62, 0.02, 255),
    "viz": ("#257de0", "#f47230", "#00b894"),
    "base": "#f6f7fa",
    "surface": "#ffffff",
    "text": "#14171c",
    "muted": "#566070",
    "faint": "#8a93a1",
    "line": "rgba(20, 30, 50, 0.09)",
    "hover": "rgba(20, 30, 50, 0.05)",
    "scrim": "rgba(20, 26, 38, 0.32)",
    "ink": "20, 30, 50",
    "edge": "rgba(255, 255, 255, 0.9)",
    "shadow": "0 1px 1px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(16, 24, 40, 0.07)",
    "shadow_l": "0 24px 64px rgba(16, 24, 40, 0.22)",
    "a0": 0.62,
    "a2": 0.6,
    "a3": 0.9,
    "glow": 0.22,
}

DARK = {
    "accent": (0.8, 0.11, HUE),
    "on_accent": "#0b1014",
    "ok": (0.78, 0.15, 152),
    "warn": (0.8, 0.14, 75),
    "amber": (0.87, 0.15, 95),  # not a Mozok token, see docs/TOKENS.md
    "crit": (0.7, 0.19, 22),
    "unknown": (0.65, 0.02, 255),
    "viz": ("#338ced", "#e76624", "#00a888"),
    "base": "#0c0e10",
    "surface": "#282e32",
    "text": "#eceff4",
    "muted": "#a3acba",
    "faint": "#707a89",
    "line": "rgba(255, 255, 255, 0.07)",
    "hover": "rgba(255, 255, 255, 0.06)",
    "scrim": "rgba(0, 0, 0, 0.5)",
    "ink": "255, 255, 255",
    "edge": "rgba(255, 255, 255, 0.08)",
    "shadow": "0 1px 1px rgba(0, 0, 0, 0.25), 0 8px 24px rgba(0, 0, 0, 0.22)",
    "shadow_l": "0 24px 64px rgba(0, 0, 0, 0.55)",
    "a0": 0.72,
    "a2": 0.46,
    "a3": 0.88,
    "glow": 0.3,
}


def tinted(t: dict, hue: float) -> dict:
    """The same tokens with another accent; state colours do not change."""
    l, c, _ = t["accent"]
    if l < 0.6 and hue in (ACCENTS["Teal"], ACCENTS["Green"]):  # greens look lighter: white on them would be hard to read
        l -= 0.025
    return {**t, "accent": (l, c, hue)}
