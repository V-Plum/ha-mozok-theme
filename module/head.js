/* Mozok theme, optional module: what theme variables alone cannot do.
 *
 * Adds style sheets to Home Assistant's own components. Every rule sits in a style query on --mozok-module, which
 * only the Mozok themes set, so other themes are not affected. In a browser without style queries nothing changes.
 */
const WHEN = "@container style(--mozok-module: 1)";
