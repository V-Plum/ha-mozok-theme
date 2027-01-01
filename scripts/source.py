"""Compare the copied design tokens with the current ones of Mozok, so that the two do not drift apart unnoticed.

python scripts/source.py                  read them from github.com/V-Plum/mozok
python scripts/source.py --mozok <dir>    read them from a checkout
"""
import argparse
import re
import sys
import urllib.request
from pathlib import Path

from mozok_theme import tokens
from mozok_theme.shape import SHAPE

RAW = "https://raw.githubusercontent.com/V-Plum/mozok/main/"
CSS, PREFS = "app/src/app.css", "app/src/lib/prefs.svelte.ts"
SAME = ("accent", "on-accent", "ok", "warn", "crit", "unknown", "viz-1", "viz-2", "viz-3", "base", "surface", "text", "muted",
        "faint", "line", "hover", "scrim", "edge", "shadow", "shadow-l", "a0", "a2", "a3", "glow", "hue", "blur", "r-m", "r-l")


def block(css: str, opening: str) -> dict[str, str]:
    """The variables of the first block that starts this way."""
    found = re.search(re.escape(opening) + r"\s*\{([^}]*)\}", css)
    if not found:
        raise SystemExit(f"{CSS}: no block {opening}")
    return dict(re.findall(r"--([\w-]+):\s*([^;]+);", re.sub(r"/\*.*?\*/", "", found[1], flags=re.S)))


def plain(value: str, hue: str = "") -> tuple:
    """One form for both spellings: #fff and 255 255 255, rgb(0 0 0 / 0.5) and rgba(0, 0, 0, 0.5)."""
    value = re.sub(r"#([0-9a-f])([0-9a-f])([0-9a-f])\b", r"#\1\1\2\2\3\3", value.strip().lower())
    value = re.sub(r"#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})\b", lambda m: " ".join(str(int(x, 16)) for x in m.groups()), value)
    value = value.replace("var(--hue)", hue).replace("rgba(", "rgb(")
    return tuple(float(p) if re.fullmatch(r"-?[\d.]+", p) else p for p in re.findall(r"-?\d*\.?\d+|[a-z]+", value) if p != "oklch")


def ours(t: dict, name: str) -> str:
    shape = {k: v for part in SHAPE.values() for k, v in part.items()}
    fixed = {"hue": str(tokens.HUE), "blur": re.search(r"blur\((\w+)\)", tokens.BLUR)[1],
             "r-m": shape["ha-card-border-radius"], "r-l": shape["ha-dialog-border-radius"]}
    if name in fixed:
        return fixed[name]
    value = t["viz"][int(name[-1]) - 1] if name.startswith("viz-") else t[name.replace("-", "_")]
    return " ".join(map(str, value)) if isinstance(value, tuple) else str(value)


def main() -> int:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("--mozok", type=Path)
    a = args.parse_args()

    def read(path: str) -> str:
        if a.mozok:
            return (a.mozok / path).read_text("utf-8")
        with urllib.request.urlopen(RAW + path, timeout=30) as answer:
            return answer.read().decode("utf-8")

    css, prefs = read(CSS), read(PREFS)
    light = block(css, ":root")
    dark = {**light, **block(css, ':root[data-theme="dark"]')}
    bad = [f"{mode}: --{name} is {theirs[name]} in Mozok, {ours(t, name)} here"
           for mode, theirs, t in (("light", light, tokens.LIGHT), ("dark", dark, tokens.DARK))
           for name in SAME if plain(theirs[name], theirs["hue"]) != plain(ours(t, name))]
    accents = {int(h) for h in re.findall(r"\{ hue: (\d+), name:", prefs)}
    known = {tokens.HUE, *tokens.ACCENTS.values(), *tokens.LEFT_OUT.values()}
    if accents != known:
        bad.append(f"accents: {sorted(accents)} in Mozok, {sorted(known)} here")
    print("\n".join(bad) or f"ok: {2 * len(SAME)} tokens and {len(accents)} accents are the same")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
