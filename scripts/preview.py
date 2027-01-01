"""Screenshots of the theme on the public Home Assistant demo. Needs Chrome, PyYAML and websockets.

python scripts/preview.py <output folder> [--theme "Mozok Solid"] [--only light dark-dialog] [--tree <other checkout>]

The theme is put into the demo page inside a throw-away browser profile; nothing is sent anywhere
and no real Home Assistant is touched.
"""
import argparse
import asyncio
import base64
import contextlib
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

ROOT = Path(__file__).resolve().parent.parent
SHOTS = {  # name: (page, dark, width, height)
    "dark": ("#/lovelace/0", True, 1300, 900),
    "dark-dialog": ("#/lovelace/0", True, 1300, 900),
    "light-dialog": ("#/lovelace/0", False, 1300, 900),
    "dark-scrolled": ("#/lovelace/0", True, 400, 850),
    "light": ("#/lovelace/0", False, 1300, 900),
    "dark-energy": ("#/energy", True, 1300, 900),
    "dark-switch": ("#/lovelace/0", True, 700, 760),
    "light-lock": ("#/lovelace/0", False, 700, 760),
    "dark-unlocked": ("#/lovelace/0", True, 700, 760),
    "dark-fan": ("#/lovelace/0", True, 700, 760),
    "dark-inputs": ("#/lovelace/0", True, 900, 760),
    "light-inputs": ("#/lovelace/0", False, 900, 760),
    "dark-parts": ("#/lovelace/0", True, 1000, 1350),
    "light-parts": ("#/lovelace/0", False, 1000, 1350),
    "dark-activity": ("#/lovelace/0", True, 960, 520),
    "light-activity": ("#/lovelace/0", False, 960, 520),
    "dark-sidebar": ("#/lovelace/0", True, 1300, 900),
    "light-sidebar": ("#/lovelace/0", False, 1300, 900),
    "dark-menu": ("#/lovelace/0", True, 400, 850),
    "light-menu": ("#/lovelace/0", False, 400, 850),
    "dark-alerts": ("#/lovelace/0", True, 700, 500),
    "light-alerts": ("#/lovelace/0", False, 700, 500),
    "dark-list": ("#/lovelace/0", True, 500, 420),
    "light-list": ("#/lovelace/0", False, 500, 420),
    "dark-phone": ("#/lovelace/0", True, 400, 850),
    "dark-solid": ("#/lovelace/0", True, 1300, 900),
    "light-solid": ("#/lovelace/0", False, 1300, 900),
    "light-violet": ("#/lovelace/0", False, 1300, 900),
}
OWN_THEME = {"dark-solid": "Mozok Solid", "light-solid": "Mozok Solid", "light-violet": "Mozok Violet"}
APPLY = """(async () => {
  const el = document.querySelector('ha-demo'), dark = %s;
  const themes = {...el.hass.themes, themes: {...el.hass.themes.themes, ...%s}, theme: '%s', darkMode: dark};
  el._updateHass({themes, selectedTheme: {theme: '%s', dark}});
  el._applyTheme?.(dark);
  await new Promise(r => setTimeout(r, 2500));
  return getComputedStyle(document.documentElement).getPropertyValue('--mozok-unknown') || (themes.theme === 'default' && 'default');
})()"""

EXTRA = {  # what to do on the page before the picture
    # charts take their colours when they are made: leave the page and come back
    "dark-energy": """(async () => { location.hash = '#/lovelace/0'; await new Promise(r => setTimeout(r, 1500));
      location.hash = '#/energy'; await new Promise(r => setTimeout(r, 4000)); })()""",
    "dark-scrolled": "window.scrollTo(0, 430)",
}


def more_info(entity: str) -> str:
    """Opens the dialog of an entity that is added to the demo for this."""
    return """(() => { const el = document.querySelector('ha-demo'), id = '%s', now = new Date().toISOString();
      el._updateHass({states: {...el.hass.states, [id]: {entity_id: id, last_changed: now, last_updated: now,
        context: {id: '1', user_id: null, parent_id: null}, state: {'lock.preview': 'locked', 'lock.open': 'unlocked'}[id] || 'on',
        attributes: {friendly_name: 'Preview', ...(id.startsWith('fan') ? {percentage: 66, percentage_step: 33.3, supported_features: 1} : {}),
          ...(id.startsWith('light') ? {brightness: 190, color_mode: 'brightness', supported_color_modes: ['brightness']} : {})}}}});
      el.dispatchEvent(new CustomEvent('hass-more-info', {detail: {entityId: id}})); })()""" % entity


EXTRA["dark-dialog"] = EXTRA["light-dialog"] = more_info("light.preview")
EXTRA["dark-switch"] = more_info("switch.preview")
EXTRA["light-lock"] = more_info("lock.preview")
EXTRA["dark-unlocked"] = more_info("lock.open")
EXTRA["dark-fan"] = more_info("fan.preview")
# Rows with fields, which the demo does not have, in two cards: as wide as a dashboard column and as a phone.
# Returns how far the content sticks out of each card, in pixels.
INPUTS = """(async () => {
  const el = document.querySelector('ha-demo'), helpers = await window.loadCardHelpers();
  const st = (id, state, attributes) => ({entity_id: id, state, attributes, last_changed: new Date().toISOString(),
    last_updated: new Date().toISOString(), context: {id: '1', user_id: null, parent_id: null}});
  const extra = [
    st('input_number.price', '4.32', {friendly_name: 'Day price', min: 0, max: 20, step: 0.01, mode: 'box',
      unit_of_measurement: 'UAH/kWh'}),
    st('input_number.limit', '50', {friendly_name: 'Alert threshold', min: 0, max: 100, step: 1, mode: 'slider'}),
    st('input_select.zone', 'night', {friendly_name: 'House, day', options: ['day', 'night']}),
    st('input_datetime.beat', '2027-01-01 02:19:00', {friendly_name: 'Last heartbeat', has_date: true, has_time: true,
      year: 2027, month: 1, day: 1, hour: 2, minute: 19, second: 0}),
    st('input_datetime.start', '16:10:00', {friendly_name: 'Start', has_date: false, has_time: true}),
    st('input_text.label', '1798204534', {friendly_name: 'Label', min: 0, max: 100, mode: 'text'}),
    st('input_boolean.auto', 'on', {friendly_name: 'Automatic mode'})];
  el._updateHass({states: {...el.hass.states, ...Object.fromEntries(extra.map(s => [s.entity_id, s]))}});
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9;display:flex;gap:24px;padding:24px;align-items:flex-start;' +
    'background:var(--ha-panel-background,var(--primary-background-color));font-family:var(--ha-font-family-body)';
  for (const width of [381, 340]) {
    const card = helpers.createCardElement({type: 'entities', title: width + ' px', entities: extra.map(s => s.entity_id)});
    card.hass = el.hass; card.style.cssText = `width:${width}px;flex:none`; box.append(card);
  }
  document.body.append(box);
  await new Promise(r => setTimeout(r, 2500));
  const deep = (root, f) => root.querySelectorAll('*').forEach(e => { f(e); if (e.shadowRoot) deep(e.shadowRoot, f); });
  return JSON.stringify([...box.children].map(card => {
    const edge = card.getBoundingClientRect().right - 16; let out = 0;
    deep(card.shadowRoot, e => { if (e.localName === 'ha-input' || e.localName === 'ha-select')
      out = Math.max(out, e.getBoundingClientRect().right - edge); });
    return Math.round(out);
  }));
})()"""
EXTRA["dark-inputs"] = EXTRA["light-inputs"] = INPUTS
# Single components in states which are hard to meet: gauges at both ends of the scale, 12 hours, empty, disabled.
PARTS = """(async () => {
  const el = document.querySelector('ha-demo'), helpers = await window.loadCardHelpers();
  const make = (type, config, states) => {
    el._updateHass({states: {...el.hass.states, ...states}});
    const c = helpers.createCardElement({type, ...config}); c.hass = el.hass; return c; };
  const now = new Date().toISOString(), one = (id, state, attributes) => ({[id]: {entity_id: id, state, attributes,
    last_changed: now, last_updated: now, context: {id: '1', user_id: null, parent_id: null}}});
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9;display:flex;flex-wrap:wrap;gap:16px;padding:24px;align-content:flex-start;' +
    'background:var(--ha-panel-background,var(--primary-background-color));font-family:var(--ha-font-family-body)';
  const severity = {green: 0, yellow: 75, red: 90};
  make('gauge', {entity: 'sensor.g'}, {});  // starts loading the component
  await customElements.whenDefined('hui-gauge-card');
  for (const extra of [{needle: true, severity}, {severity}, {}]) for (const value of [0, 3, 50, 100]) {
    const card = make('gauge', {entity: 'sensor.g' + value, name: 'Gauge', min: 0, max: 100, ...extra},
      one('sensor.g' + value, String(value), {unit_of_measurement: 'W'}));
    card.style.width = '220px'; box.append(card);
  }
  make('button', {entity: 'sensor.g'}, {});
  await customElements.whenDefined('hui-button-card');
  for (const name of ['Theme Test Light', 'Short', 'Averyveryverylongsinglename']) {
    const card = make('button', {entity: 'switch.b', name, show_state: true}, one('switch.b', 'on', {}));
    card.style.cssText = 'width:122px;height:122px'; box.append(card);
  }
  const notes = make('markdown', {content: '`code`\\n\\n```yaml\\ntype: markdown\\n```\\n\\n' + ['info', 'success', 'warning', 'error']
    .map(t => `<ha-alert alert-type="${t}"${t === 'error' ? ' title="Title"' : ''}>Text</ha-alert>`).join('\\n')}, {});
  notes.style.width = '300px'; box.append(notes);
  const narrow = make('gauge', {entity: 'sensor.g50', name: 'Red from 98', min: 0, max: 100, needle: true,
    severity: {green: 0, yellow: 75, red: 98}}, {});
  narrow.style.width = '220px'; box.append(narrow);
  box.append(make('entities', {entities: [{type: 'buttons', entities: ['switch.b', 'sensor.g3', {entity: 'switch.b', name: 'Name'}]}]}, {}));
  box.append(make('entities', {entities: ['input_datetime.t']}, one('input_datetime.t', '16:10:00',
    {friendly_name: 'Loads the fields', has_date: false, has_time: true, hour: 16, minute: 10, second: 0})));
  el.shadowRoot.append(box);  // inside, so that the cards find the formatters
  await customElements.whenDefined('ha-base-time-input');
  const put = (tag, props) => { const e = Object.assign(document.createElement(tag), props); box.append(e); return e; };
  put('ha-base-time-input', {label: '12 hours', format: 12, hours: 4, minutes: 10, amPm: 'PM', enableSecond: false});
  for (const value of [0, 5, 40, 100]) {
    const e = put('ha-control-slider', {value, min: 0, max: 100, showHandle: true});
    e.style.cssText = 'width:220px;--control-slider-thickness:42px;--control-slider-border-radius:var(--ha-border-radius-pill)';
  }
  for (const value of [0, 100]) {
    const e = put('ha-control-slider', {value, min: 0, max: 100, mode: 'cursor', showHandle: value === 0});
    e.style.cssText = 'width:220px;--control-slider-thickness:42px;--control-slider-border-radius:var(--ha-border-radius-pill)';
  }
  for (const [value, showHandle, mode] of [[10, false, 'start'], [50, false, 'start'], [30, true, 'end']]) {
    const e = put('ha-control-slider', {value, min: 0, max: 100, showHandle, mode});
    e.style.cssText = 'width:220px;--control-slider-thickness:42px;--control-slider-border-radius:var(--ha-border-radius-pill)';
  }
  const focused = put('ha-base-time-input', {label: 'Focused', format: 24, hours: 4, minutes: 10});
  put('ha-input', {label: 'Empty date', type: 'date'});
  put('ha-input', {label: 'Disabled', value: 'text', disabled: true});
  put('ha-input', {label: 'Empty text'});
  await new Promise(r => setTimeout(r, 2500));
  focused.shadowRoot.querySelector('ha-input')?.focus();
  await new Promise(r => setTimeout(r, 300));
})()"""
EXTRA["dark-parts"] = EXTRA["light-parts"] = PARTS
# The activity card, scrolled a little, with one row as under the pointer.
ACTIVITY = """(async () => {
  const el = document.querySelector('ha-demo'), helpers = await window.loadCardHelpers(), c = el.hass.connection;
  const real = c.subscribeMessage.bind(c), now = Date.now() / 1000;
  const events = [...Array(14)].map((_, i) => ({when: now - i * 40000, name: 'Low battery, digest ' + i, domain: 'automation',
    entity_id: 'automation.a', message: 'triggered', source: 'time'}));
  c.subscribeMessage = (cb, msg, ...rest) => msg.type === 'logbook/event_stream'
    ? (setTimeout(() => cb({events: [...events].reverse()}), 50), Promise.resolve(() => {})) : real(cb, msg, ...rest);
  el._updateHass({states: {...el.hass.states, 'automation.a': {entity_id: 'automation.a', state: 'on',
    attributes: {friendly_name: 'Low battery'}, last_changed: new Date().toISOString(), last_updated: new Date().toISOString(),
    context: {id: '1', user_id: null, parent_id: null}}},
    config: {...el.hass.config, components: [...el.hass.config.components, 'logbook']}});
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9;display:flex;gap:24px;padding:24px;align-items:flex-start;' +
    'background:var(--ha-panel-background,var(--primary-background-color));font-family:var(--ha-font-family-body)';
  el.shadowRoot.append(box);
  for (const title of [undefined, 'Activity']) {
    const card = helpers.createCardElement({type: 'logbook', target: {entity_id: ['automation.a']}, hours_to_show: 168, title});
    card.hass = el.hass; card.style.cssText = 'width:440px;flex:none'; box.append(card);
  }
  await new Promise(r => setTimeout(r, 3000));
  const deep = (root, f) => root.querySelectorAll('*').forEach(e => { f(e); if (e.shadowRoot) deep(e.shadowRoot, f); });
  deep(box, e => { if (e.localName === 'lit-virtualizer') e.scrollTop = 30; });
  await new Promise(r => setTimeout(r, 500));
  let n = 0; deep(box, e => { if (e.classList?.contains('entry') && n++ % 4 === 2)
    e.style.backgroundColor = 'rgba(var(--rgb-primary-text-color), 0.04)'; });
})()"""
EXTRA["dark-activity"] = EXTRA["light-activity"] = ACTIVITY
EXTRA["dark-sidebar"] = EXTRA["light-sidebar"] = "document.querySelector('ha-demo')._updateHass({dockedSidebar: 'docked'})"
EXTRA["dark-menu"] = EXTRA["light-menu"] = """document.querySelector('ha-demo').shadowRoot.querySelector('home-assistant-main')
  .dispatchEvent(new CustomEvent('hass-toggle-menu', {bubbles: true, composed: true, detail: {open: true}}))"""
# What breathes: an alarm that went off, a jammed lock, an error. Next to them a lock that is just locked.
ALERTS = """(async () => {
  const el = document.querySelector('ha-demo'), helpers = await window.loadCardHelpers(), now = new Date().toISOString();
  const states = {'alarm_control_panel.a': 'triggered', 'lock.j': 'jammed', 'lock.l': 'locked'};
  el._updateHass({states: {...el.hass.states, ...Object.fromEntries(Object.entries(states).map(([id, state]) => [id, {entity_id: id,
    state, attributes: {friendly_name: id}, last_changed: now, last_updated: now, context: {id: '1', user_id: null, parent_id: null}}]))}});
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:9;display:grid;grid-template-columns:300px 300px;gap:16px;padding:24px;align-content:start;' +
    'background:var(--ha-panel-background,var(--primary-background-color));font-family:var(--ha-font-family-body)';
  el.shadowRoot.append(box);
  for (const config of [...Object.keys(states).map(entity => ({type: 'tile', entity})),
    {type: 'markdown', content: '<ha-alert alert-type="error">Text</ha-alert>'}]) {
    const card = helpers.createCardElement(config); card.hass = el.hass; box.append(card);
  }
  await new Promise(r => setTimeout(r, 2000));
  const deep = (root, f) => root.querySelectorAll('*').forEach(e => { f(e); if (e.shadowRoot) deep(e.shadowRoot, f); });
  deep(box, e => e.getAnimations({subtree: false}).concat(...[...document.getAnimations()].filter(a => a.effect.target === e))
    .forEach(a => { if (a.animationName === 'mozok-breathe') { a.pause(); a.currentTime = 1800; } }));
})()"""
LIST = """(async () => {
  const el = document.querySelector('ha-demo'), box = document.createElement('div'), list = document.createElement('ha-select');
  box.style.cssText = 'position:fixed;inset:0;z-index:9;padding:24px;background:var(--ha-panel-background,var(--primary-background-color))';
  (await window.loadCardHelpers()).createCardElement({type: 'entities', entities: []});
  Object.assign(list, {label: 'Work mode', value: 'Blink',
    options: ['Solid', 'Blink', 'Breathe', 'Wipe', 'Sweep', 'Dynamic', 'Rainbow', 'Scan', 'Fade', 'Theater'].map(v => ({value: v, label: v}))});
  box.append(list); el.shadowRoot.append(box);
  await new Promise(r => setTimeout(r, 1500));
  list.shadowRoot.querySelector('ha-dropdown').open = true;
  await new Promise(r => setTimeout(r, 800));
  list.shadowRoot.querySelectorAll('ha-dropdown-item')[3].style.backgroundColor =  // as under the pointer
    'var(--wa-color-neutral-fill-normal)';
})()"""
EXTRA["dark-list"] = EXTRA["light-list"] = LIST
EXTRA["dark-alerts"] = EXTRA["light-alerts"] = ALERTS
AT_ONCE = 2 if os.environ.get("CI") else 4  # browsers
# The same picture every time: the demo makes up its history at random and around the present moment.
SAME = """(() => {
  let seed = 7; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const Real = Date, shift = Real.UTC(2027, 0, 1, 12) - Real.now();
  Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + shift); } static now() { return Real.now() + shift; } };
})()"""
# Movement comes to its end, and what never ends stands at its beginning. Alerts stop at their peak by themselves.
STILL = """(() => {
  const deep = (root) => root.querySelectorAll('*').forEach(e => {
    for (const a of e.getAnimations({subtree: true})) if (a.playState === 'running') {  // with ::before and ::after
      if (a.effect.getComputedTiming().endTime === Infinity) { a.pause(); a.currentTime = 0; } else a.finish(); }
    if (e.shadowRoot) deep(e.shadowRoot); });
  deep(document);
})()"""


def chrome() -> str:
    roots = [os.environ.get(v, "") for v in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA")]
    places = [f"{r}/Google/Chrome/Application/chrome.exe" for r in roots if r]
    places += ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
    found = next((p for p in places if Path(p).exists()), None) or shutil.which("google-chrome") or shutil.which("chromium")
    return found or sys.exit("Chrome not found")


@contextlib.asynccontextmanager
async def opened(name: str, themes: dict, variant: str, module: str, size: tuple[int, int] | None = None):
    """A page of the demo in the theme. Gives call() for the DevTools protocol and js()."""
    page, dark, width, height = SHOTS[name]
    width, height = size or (width, height)
    # One browser per picture: Chrome does not draw tabs that are in the background.
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        proc = subprocess.Popen([chrome(), "--headless=new", "--remote-debugging-port=0", "--no-first-run", "--accept-lang=en-US",
                                 "--disable-dev-shm-usage", f"--user-data-dir={profile}", "about:blank"],
                                stderr=(log := open(Path(profile, "chrome.log"), "wb")))
        try:
            port_file = Path(profile, "DevToolsActivePort")
            for _ in range(240):
                if port_file.exists() and port_file.read_text().strip():
                    break
                if proc.poll() is not None:
                    break
                await asyncio.sleep(0.25)
            else:
                proc.kill()
            if not port_file.exists():
                raise RuntimeError("Chrome did not start:\n" + Path(profile, "chrome.log").read_text("utf-8", "replace")[-3000:])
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
                # the same pictures on every computer, also where the system asks for less motion
                await call("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "no-preference"}])
                await call("Page.enable")
                await call("Page.addScriptToEvaluateOnNewDocument", source=SAME)
                await call("Page.navigate", url="https://demo.home-assistant.io/" + page)
                for _ in range(40):
                    if await js("!!document.querySelector('ha-demo')?.hass?.themes"):
                        break
                    await asyncio.sleep(0.5)
                await asyncio.sleep(5)
                if not await js(APPLY % (json.dumps(dark), json.dumps(themes), variant, variant)):
                    raise RuntimeError(f"{name}: the theme was not applied")
                if module:
                    await js(module + "\n;0")
                    await asyncio.sleep(1)
                yield call, js
                await ws.send(json.dumps({"id": 0, "method": "Browser.close"}))
        finally:
            try:
                await asyncio.to_thread(proc.wait, 5)
            except subprocess.TimeoutExpired:
                proc.kill()
            log.close()


async def shoot(name: str, out: Path, themes: dict, variant: str, module: str) -> None:
    async with opened(name, themes, OWN_THEME.get(name, variant), module) as (call, js):
        if name in EXTRA:
            result = await js(EXTRA[name])
            if result is not None:
                print(name, "sticks out of the cards by, px:", result)
            await asyncio.sleep(2)
        await js(STILL)
        await asyncio.sleep(0.3)
        shot = await call("Page.captureScreenshot", format="png")
        (out / f"{name}.png").write_bytes(base64.b64decode(shot["data"]))
        print(out / f"{name}.png")


async def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("out", type=Path)
    args.add_argument("--theme", default="Mozok")
    args.add_argument("--no-module", action="store_true", help="the theme file alone")
    args.add_argument("--only", nargs="+", choices=SHOTS, default=list(SHOTS))
    args.add_argument("--tree", type=Path, default=ROOT, help="take the theme and the module from this checkout")
    a = args.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    themes = yaml.safe_load((a.tree / "themes" / "mozok.yaml").read_text("utf-8"))
    module = "" if a.no_module else (a.tree / "www" / "mozok-theme.js").read_text("utf-8")
    gate = asyncio.Semaphore(AT_ONCE)

    async def one(name):
        async with gate:
            await shoot(name, a.out, themes, a.theme, module)

    await asyncio.gather(*map(one, a.only))


if __name__ == "__main__":
    asyncio.run(main())
