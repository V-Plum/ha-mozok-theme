"""Colour maths: OKLCH to sRGB hex, blending, WCAG contrast. No dependencies."""
import math


def _linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _encode(c: float) -> float:
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def to_rgb(hex_: str) -> tuple[int, int, int]:
    return tuple(int(hex_[i:i + 2], 16) for i in (1, 3, 5))


def to_hex(rgb) -> str:
    return "#" + "".join(f"{round(min(max(c, 0), 255)):02x}" for c in rgb)


def oklch(l: float, c: float, h: float) -> str:
    """Out-of-gamut channels are clipped, as browsers do on an sRGB screen."""
    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h))
    x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
    y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
    z = (l - 0.0894841775 * a - 1.2914855480 * b) ** 3
    rgb = (
        4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
        -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
        -0.0041960863 * x - 0.7034186147 * y + 1.7076147010 * z,
    )
    return to_hex(255 * _encode(min(max(v, 0), 1)) for v in rgb)


def distance(a: tuple, b: tuple) -> float:
    """How different two OKLCH colours look: 100 times their distance in OKLab, about 2 is just visible."""
    (l1, c1, h1), (l2, c2, h2) = a, b
    return 100 * math.hypot(l1 - l2, math.dist((c1 * math.cos(math.radians(h1)), c1 * math.sin(math.radians(h1))),
                                               (c2 * math.cos(math.radians(h2)), c2 * math.sin(math.radians(h2)))))


def blend(top: str, alpha: float, under: str) -> str:
    return to_hex(t * alpha + u * (1 - alpha) for t, u in zip(to_rgb(top), to_rgb(under)))


def contrast(a: str, b: str) -> float:
    def lum(h):
        r, g, b_ = (_linear(c / 255) for c in to_rgb(h))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b_
    hi, lo = sorted((lum(a), lum(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


# step: (lightness, share of the base chroma). Home Assistant's own formula scales lightness from zero,
# which turns the steps 05-20 into plain black and hides the quiet fills of the dark mode.
STEPS = {
    5: (0.19, 0.35), 10: (0.24, 0.45), 20: (0.32, 0.6), 30: (0.40, 0.8), 40: (0.48, 0.95), 50: (0.57, 1),
    60: (0.67, 0.95), 70: (0.76, 0.75), 80: (0.85, 0.45), 90: (0.93, 0.22), 95: (0.965, 0.11),
}


def palette(c: float, h: float) -> dict[int, str]:
    return {step: oklch(l, c * share, h) for step, (l, share) in STEPS.items()}


def rgba(hex_: str, alpha: float) -> str:
    return f"rgba({', '.join(map(str, to_rgb(hex_)))}, {round(alpha, 3)})"
