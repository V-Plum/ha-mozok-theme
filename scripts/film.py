"""The short film for the README, on the public demo: cards arrive, light follows the mouse, a lamp goes on, its dialog grows
out of the card.

python scripts/film.py docs/images/motion.webp

Chrome runs all movement slowed down meanwhile, so that there is time to take every frame. Needs Pillow and what preview.py needs.
"""
import asyncio
import base64
import io
import sys
import time
from pathlib import Path

import yaml
from PIL import Image

from preview import ROOT, opened

SIZE = (1000, 620)
SLOW = 6
FRAME = 0.066  # seconds of the film
FIND = """(() => { const all = (root) => [...root.querySelectorAll('*')].flatMap(e => [e, ...(e.shadowRoot ? all(e.shadowRoot) : [])]);
  const card = all(document).find(e => e.localName === 'hui-tile-card' && e._config?.entity === '%s');
  const {left, top, width, height} = card.getBoundingClientRect(); return [left, top, width, height]; })()"""
LAMPS = """(() => { const s = document.querySelector('ha-demo').hass.states;
  const all = (root) => [...root.querySelectorAll('*')].flatMap(e => [e, ...(e.shadowRoot ? all(e.shadowRoot) : [])]);
  return all(document).filter(e => e.localName === 'hui-tile-card' && e._config?.entity?.startsWith('light.'))
    .map(e => [e._config.entity, s[e._config.entity].state]); })()"""


async def main(out: Path) -> None:
    themes = yaml.safe_load((ROOT / "themes" / "mozok.yaml").read_text("utf-8"))
    frames = []
    async with opened("dark", themes, "Mozok", (ROOT / "www" / "mozok-theme.js").read_text("utf-8"), SIZE) as (call, js):
        async def film(seconds: float, each=None):
            for i in range(round(seconds / FRAME)):
                start = time.monotonic()
                if each:
                    await each(i * FRAME / seconds)
                shot = await call("Page.captureScreenshot", format="png")
                frames.append(Image.open(io.BytesIO(base64.b64decode(shot["data"]))).convert("RGB"))
                await asyncio.sleep(max(0, FRAME * SLOW - (time.monotonic() - start)))

        async def mouse(kind, x, y, **more):
            await call("Input.dispatchMouseEvent", type=kind, x=x, y=y, **more)

        async def click(x, y):
            await mouse("mousePressed", x, y, button="left", clickCount=1)
            await film(0.13)
            await mouse("mouseReleased", x, y, button="left", clickCount=1)

        lamps = await js(LAMPS)
        print(lamps)
        off = next(e for e, state in lamps if state == "off")
        await call("Animation.enable")
        await call("Animation.setPlaybackRate", playbackRate=1 / SLOW)
        await js("location.hash = '#/map'")
        await asyncio.sleep(2)
        await js("location.hash = '#/lovelace/0'")
        await film(1.3)
        x, y, width, height = await js(FIND % off)
        middle = (x + width * 0.7, y + 22)
        here = [250, 560]

        async def go(part):
            part = part * part * (3 - 2 * part)
            await mouse("mouseMoved", here[0] + (x + 28 - here[0]) * part, here[1] + (y + 28 - here[1]) * part)
        await film(1.7, go)
        await click(x + 28, y + 28)  # its icon: on
        await film(1.0)
        await mouse("mouseMoved", *middle)
        await film(0.2)
        await click(*middle)  # the card: its dialog
        await film(1.5)
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=round(FRAME * 1000), loop=0, quality=86, method=6)
    print(out, len(frames), "frames,", out.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    asyncio.run(main(Path(sys.argv[1])))
