# Changelog

## 1.0.2

Fixed: when the mouse left the window and came back beside the cards, the module wrote errors to the log of Home Assistant.

## 1.0.1

Only the instructions changed: the module now installs from the Marketplace, from its own repository
[ha-mozok-theme-module](https://github.com/V-Plum/ha-mozok-theme-module).

## 1.0.0

The first release.

- Six themes with light and dark modes: **Mozok** (glass), **Mozok Solid** (no transparency or blur, for slower devices) and the
  accents **Teal, Violet, Crimson, Green**.
- Optional module `mozok-theme.js`: floating sidebar, round fields, sliders and menus, calm charts, light that shows what is on,
  a background that follows the sun, and short movements that respect the "reduce motion" setting.
- Made with Home Assistant 2026.12. It works from 2026.11; there the module leaves six places in the standard look.
- The module changes how sliders read a touch, so that the handle stays under the finger. See the README.
