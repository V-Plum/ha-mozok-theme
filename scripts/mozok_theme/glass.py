"""Surfaces of the two variants: layered glass over a soft glow, or the same layers without transparency."""
from .color import blend, oklch, to_rgb
from .tokens import BLUR, HUE


def _rgba(hex_: str, alpha: float) -> str:
    return f"rgba({', '.join(map(str, to_rgb(hex_)))}, {round(alpha, 3)})"


def _glow(t: dict) -> str:
    """The two spots behind the content of every page; `body::before` in Mozok."""
    accent = _rgba(oklch(0.7, 0.13, HUE), t["glow"])
    second = _rgba(oklch(0.62, 0.12, HUE + 70), t["glow"] * 0.6)
    return (f"radial-gradient(52vw 46vh at 88% 4%, {accent}, transparent 70%), "
            f"radial-gradient(44vw 50vh at 30% 108%, {second}, transparent 70%), {t['base']} fixed")


def surfaces(t: dict, glass: bool) -> dict[str, dict[str, str]]:
    edge = f"inset 0 1px 0 {t['edge']}"
    blur = BLUR if glass else "none"

    def layer(alpha):
        return _rgba(t["surface"], alpha) if glass else blend(t["surface"], alpha, t["base"])

    return {
        "Glass" if glass else "The glass layers without transparency": {
            "ha-panel-background": _glow(t) if glass else t["base"],
            "ha-panel-toolbar-background": t["base"],
            "app-header-background-color": _rgba(t["base"], t["a0"]) if glass else t["base"],
            "app-header-backdrop-filter": blur,
            "ha-card-background": layer(t["a2"]),
            "ha-card-backdrop-filter": blur,
            "ha-card-box-shadow": f"{edge}, {t['shadow']}",
            "ha-dialog-surface-background": layer(t["a3"]),
            "ha-dialog-surface-backdrop-filter": blur,
            "ha-dialog-scrim-backdrop-filter": "none",
            "dialog-box-shadow": f"{edge}, {t['shadow_l']}",
        },
    }
