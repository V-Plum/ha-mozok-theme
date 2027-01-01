"""Screenshots of the theme on the public Home Assistant demo. Needs Chrome, PyYAML and websockets.

python scripts/preview.py <output folder> [--theme "Mozok Solid"] [--only light dark-dialog]

The theme is put into the demo page inside a throw-away browser profile; nothing is sent anywhere
and no real Home Assistant is touched.
"""
import argparse
import asyncio
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

import websockets
import yaml

THEME = Path(__file__).resolve().parent.parent / "themes" / "mozok.yaml"
SHOTS = {  # name: (page, dark, width, height)
    "dark": ("#/lovelace/0", True, 1300, 900),
    "dark-dialog": ("#/lovelace/0", True, 1300, 900),
    "light-dialog": ("#/lovelace/0", False, 1300, 900),
    "dark-scrolled": ("#/lovelace/0", True, 400, 850),
    "light": ("#/lovelace/0", False, 1300, 900),
    "dark-energy": ("#/energy", True, 1300, 900),
    "dark-phone": ("#/lovelace/0", True, 400, 850),
}
APPLY = """(async () => {
  const el = document.querySelector('ha-demo'), dark = %s;
  const themes = {...el.hass.themes, themes: {...el.hass.themes.themes, ...%s}, theme: '%s', darkMode: dark};
  el._updateHass({themes, selectedTheme: {theme: '%s', dark}});
  el._applyTheme?.(dark);
  await new Promise(r => setTimeout(r, 2500));
  return getComputedStyle(document.documentElement).getPropertyValue('--mozok-unknown');
})()"""

EXTRA = {  # what to do on the page before the picture
    "dark-scrolled": "window.scrollTo(0, 430)",
}
EXTRA["dark-dialog"] = EXTRA["light-dialog"] = """document.querySelector('ha-demo').dispatchEvent(
  new CustomEvent('hass-more-info', {detail: {entityId: Object.keys(document.querySelector('ha-demo').hass.states)
    .find(e => e.startsWith('light.') && document.querySelector('ha-demo').hass.states[e].state === 'on')}}))"""
AT_ONCE = 4  # browsers


def chrome() -> str:
    roots = [os.environ.get(v, "") for v in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA")]
    places = [f"{r}/Google/Chrome/Application/chrome.exe" for r in roots if r]
    places += ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
    found = next((p for p in places if Path(p).exists()), None) or shutil.which("google-chrome") or shutil.which("chromium")
    return found or sys.exit("Chrome not found")


async def shoot(name: str, out: Path, themes: dict, variant: str) -> None:
    page, dark, width, height = SHOTS[name]
    # One browser per picture: Chrome does not draw tabs that are in the background.
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        proc = subprocess.Popen([chrome(), "--headless=new", "--remote-debugging-port=0", "--no-first-run",
                                 f"--user-data-dir={profile}", "about:blank"], stderr=subprocess.DEVNULL)
        try:
            port_file = Path(profile, "DevToolsActivePort")
            for _ in range(60):
                if port_file.exists() and port_file.read_text().strip():
                    break
                await asyncio.sleep(0.25)
            port = port_file.read_text().split()[0]
            tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list"))
            url = next(t["webSocketDebuggerUrl"] for t in tabs if t["type"] == "page")
            async with websockets.connect(url, max_size=None) as ws:
                count = 0

                async def call(method, **params):
                    nonlocal count
                    count += 1
                    await ws.send(json.dumps({"id": count, "method": method, "params": params}))
                    while True:
                        answer = json.loads(await asyncio.wait_for(ws.recv(), 25))
                        if answer.get("id") == count:
                            return answer.get("result", answer)

                async def js(code):
                    r = await call("Runtime.evaluate", expression=code, awaitPromise=True, returnByValue=True)
                    if "exceptionDetails" in r:
                        raise RuntimeError(f"{name}: {r['exceptionDetails']}")
                    return r.get("result", {}).get("value")

                await call("Emulation.setDeviceMetricsOverride", width=width, height=height,
                           deviceScaleFactor=1, mobile=width < 600)
                await call("Page.navigate", url="https://demo.home-assistant.io/" + page)
                for _ in range(40):
                    if await js("!!document.querySelector('ha-demo')?.hass?.themes"):
                        break
                    await asyncio.sleep(0.5)
                await asyncio.sleep(5)
                if not await js(APPLY % (json.dumps(dark), json.dumps(themes), variant, variant)):
                    raise RuntimeError(f"{name}: the theme was not applied")
                if name in EXTRA:
                    await js(EXTRA[name])
                    await asyncio.sleep(2)
                shot = await call("Page.captureScreenshot", format="png")
                (out / f"{name}.png").write_bytes(base64.b64decode(shot["data"]))
                print(out / f"{name}.png")
        finally:
            proc.terminate()
            proc.wait(20)


async def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("out", type=Path)
    args.add_argument("--theme", default="Mozok")
    args.add_argument("--only", nargs="+", choices=SHOTS, default=list(SHOTS))
    a = args.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    themes = yaml.safe_load(THEME.read_text("utf-8"))
    gate = asyncio.Semaphore(AT_ONCE)

    async def one(name):
        async with gate:
            await shoot(name, a.out, themes, a.theme)

    await asyncio.gather(*map(one, a.only))


if __name__ == "__main__":
    asyncio.run(main())
