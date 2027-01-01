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
TAKES = 3  # how often a page that differs is drawn again
MANY = 8  # pages: when so many differ the change is real, and drawing them again once is enough
FAINT, WIDE = 2, 0.05  # a change too soft to be counted above still counts when it covers this share of the page


def changed(one: Path, other: Path) -> tuple[Image.Image, Image.Image]:
    """Where two pictures differ: clearly, and at all."""
    before, after = (Image.open(path).convert("RGB") for path in (one, other))
    channels = ImageChops.difference(before, after).split()
    most = ImageChops.lighter(ImageChops.lighter(*channels[:2]), channels[2])
    return tuple(most.point(lambda v, limit=limit: 255 if v > limit else 0) for limit in (NOISE, FAINT))


def counts(clear: Image.Image, faint: Image.Image) -> bool:
    return share(clear) >= LEAST or share(faint) >= WIDE


def share(mask: Image.Image) -> float:
    return mask.histogram()[255] / (mask.width * mask.height)


def draw(old: Path, out: Path, names: list[str]) -> None:
    for side, tree in (("before", old), ("after", ROOT)):  # preview.py already opens several browsers at once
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
    masks = {name: changed(a.out / "before" / f"{name}.png", a.out / "after" / f"{name}.png") for name in a.only}
    masks = {name: both for name, both in masks.items() if counts(*both)}
    # Chrome now and then draws a line of text a part of a pixel aside. Draw again what differs: a real change is there every
    # time, and what differs between two pictures of the same version is chance.
    suspects = list(masks)
    for take in range(1, 1 + (TAKES if len(masks) <= MANY else 1)):
        if not masks:
            break
        out = a.out / f"take-{take}"
        draw(a.old, out, list(masks))
        for name, both in list(masks.items()):
            old, new, old0, new0 = (base / side / f"{name}.png" for base in (out, a.out) for side in ("before", "after"))
            for i in range(2):
                both = (*both[:i], ImageChops.darker(both[i], changed(old, new)[i]), *both[i + 1:])
                for chance in (changed(old0, old)[i], changed(new0, new)[i]):
                    both = (*both[:i], ImageChops.darker(both[i], ImageChops.invert(chance)), *both[i + 1:])
            masks[name] = both
        masks = {name: both for name, both in masks.items() if counts(*both)}
    lines = []
    for name, both in masks.items():
        mask = both[0] if share(both[0]) >= LEAST else both[1]
        before, after = (Image.open(a.out / side / f"{name}.png").convert("RGB") for side in ("before", "after"))
        where = Image.composite(Image.new("RGB", after.size, "#ff2d95"), Image.blend(after, Image.new("RGB", after.size), 0.6), mask)
        sheet = Image.new("RGB", (3 * after.width + 20, after.height), "white")
        for i, picture in enumerate((before, after, where)):
            sheet.paste(picture, (i * (after.width + 10), 0))
        sheet.save(a.out / f"changed-{name}.png")
        lines.append(f"| {name} | {share(both[0]):.2%} | {share(both[1]):.2%} |")
    text = "\n".join(["| Page | Clearly changed | Changed at all |", "|---|---|---|", *lines]) if lines else f"Nothing above the threshold on {len(a.only)} pages."
    if unsure := [name for name in suspects if name not in masks]:  # or something in the theme itself is different every time
        text += f"\n\nDifferent from one picture to the next, so not counted: {', '.join(unsure)}."
    print(text)
    if a.summary:
        with a.summary.open("a", encoding="utf-8") as f:
            f.write(f"### Visual changes\n\n{text}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
