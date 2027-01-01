"""Visual changes between two versions of the theme, both drawn now on the same public demo.

python scripts/compare.py <old checkout> <output folder> [--only light dark] [--summary file.md]

Stored pictures would not do: the demo changes with every version of Home Assistant. For each page that differs a picture
"before | after | where" is written. A change is not an error, it is there to be looked at. Needs Pillow and what preview.py needs.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops

from preview import ROOT, SHOTS

NOISE = 12  # of 255: softer differences cannot be seen
LEAST = 0.0002  # share of the pixels


def changed(out: Path, name: str) -> Image.Image:
    before, after = (Image.open(out / side / f"{name}.png").convert("RGB") for side in ("before", "after"))
    channels = ImageChops.difference(before, after).split()
    return ImageChops.lighter(ImageChops.lighter(*channels[:2]), channels[2]).point(lambda v: 255 if v > NOISE else 0)


def share(mask: Image.Image) -> float:
    return mask.histogram()[255] / (mask.width * mask.height)


def draw(old: Path, out: Path, names: list[str]) -> None:
    for side, tree in (("before", old), ("after", ROOT)):  # preview.py already opens four browsers at once
        subprocess.run([sys.executable, str(ROOT / "scripts" / "preview.py"), str(out / side), "--tree", str(tree), "--only", *names],
                       check=True, stdout=subprocess.DEVNULL, env={**os.environ, "PYTHONUTF8": "1"})


def main() -> int:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("old", type=Path)
    args.add_argument("out", type=Path)
    args.add_argument("--only", nargs="+", choices=SHOTS, default=list(SHOTS))
    args.add_argument("--summary", type=Path)
    a = args.parse_args()
    draw(a.old, a.out, a.only)
    masks = {name: changed(a.out, name) for name in a.only}
    # Chrome now and then draws a letter one pixel aside. Draw again what differs: chance does not strike the same place twice.
    again = [name for name, mask in masks.items() if share(mask) >= LEAST]
    if again:
        draw(a.old, a.out / "again", again)
    lines = []
    for name in again:
        mask = ImageChops.darker(masks[name], changed(a.out / "again", name))
        if (part := share(mask)) < LEAST:
            continue
        before, after = (Image.open(a.out / side / f"{name}.png").convert("RGB") for side in ("before", "after"))
        where = Image.composite(Image.new("RGB", after.size, "#ff2d95"), Image.blend(after, Image.new("RGB", after.size), 0.6), mask)
        sheet = Image.new("RGB", (3 * after.width + 20, after.height), "white")
        for i, picture in enumerate((before, after, where)):
            sheet.paste(picture, (i * (after.width + 10), 0))
        sheet.save(a.out / f"changed-{name}.png")
        lines.append(f"| {name} | {part:.2%} |")
    text = "\n".join(["| Page | Changed pixels |", "|---|---|", *lines]) if lines else f"No visible changes on {len(a.only)} pages."
    print(text)
    if a.summary:
        with a.summary.open("a", encoding="utf-8") as f:
            f.write(f"### Visual changes\n\n{text}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
