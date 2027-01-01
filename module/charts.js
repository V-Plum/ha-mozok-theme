// Charts are drawn on a canvas, out of reach for styles: their options are changed on the way to ECharts instead.
// Like in Mozok: quiet labels, only level lines, a soft fill under a single line, solid bars, a dot under the pointer.
const fade = (colour) => ({ type: "linear", x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: `${colour}57` }, { offset: 1, color: `${colour}00` }] });
// Bars of Home Assistant are pale and rely on their outline. Without it they need more strength: the main ones, and
// less of it the earlier period (32) and the outer ones of minimum, mean and maximum (3F).
const STRONGER = { "7f": "D0", "3f": "70", 32: "68" };
const solid = (colour) => (/^#[0-9a-f]{8}$/i.test(colour)
  ? colour.slice(0, 7) + (STRONGER[colour.slice(7).toLowerCase()] ?? colour.slice(7)) : colour);

const calmAxes = (theme, read) => {
  const label = { color: read("--secondary-text-color"), fontSize: 11 };
  for (const name of ["categoryAxis", "valueAxis", "logAxis", "timeAxis"]) {
    const axis = theme[name];
    axis.axisLabel = { ...axis.axisLabel, ...label };
    axis.nameTextStyle = { ...axis.nameTextStyle, ...label };
    axis.axisLine = { show: false };
    axis.axisTick = { show: false };
  }
  theme.timeAxis.splitLine.lineStyle = { color: "transparent" };
  theme.textStyle.fontFamily = read("--ha-font-family-body");
  const pointer = { color: read("--secondary-text-color"), type: "dashed", width: 1, opacity: 0.6 };
  theme.timeAxis.axisPointer = { lineStyle: pointer };
  theme.tooltip.axisPointer = { lineStyle: pointer, crossStyle: pointer };
  theme.tooltip.borderWidth = 1;
  theme.tooltip.padding = [8, 12];
  theme.tooltip.backgroundColor = read("--mozok-menu-background");
  theme.tooltip.extraCssText += `border-radius:${read("--ha-border-radius-md")};box-shadow:${read("--dialog-box-shadow")};`;
  return theme;
};

const asLine = (series, mains, read) => {
  const alone = mains === 1;
  const colour = series.color;
  const thin = (series.lineStyle?.width ?? 1.5) === 1.5;  // 0 is an area without a line
  const edge = mains > 0 && series.stack?.startsWith("band-");  // minimum or maximum: thinner than their average and below it
  return {
    ...series,
    // ECharts keeps what a later update leaves out, and a line stops being alone when another is shown again: always say it
    z: series.z ?? (alone && !edge ? 3 : 2),
    lineStyle: { ...series.lineStyle, ...(thin && { width: edge ? 1 : alone ? 2 : 1.5 }), cap: "round", join: "round" },
    areaStyle: series.areaStyle ?? (alone && !series.stack && !series.lineStyle?.type && /^#[0-9a-f]{6}/i.test(colour) ? { color: fade(colour.slice(0, 7)), origin: "start" } : undefined),
    // shown for the point under the pointer only; among several lines it would catch the pointer and raise its line
    ...(series.symbol === "circle" && !series.showSymbol && thin && (alone ? {
      symbolSize: 9,
      itemStyle: { ...series.itemStyle, borderColor: read("--card-background-color"), borderWidth: 2 },
    } : { itemStyle: { ...series.itemStyle, borderWidth: series.itemStyle?.borderWidth ?? 0 } })),
  };
};
const asBar = (series, lit) => {
  const style = (item) => ({ ...item, ...(item.color && { color: solid(item.color) }), borderWidth: 0 });
  return {
    ...series,
    color: solid(series.color),
    itemStyle: style(series.itemStyle ?? {}),
    data: series.data?.map((item) => (item?.itemStyle ? { ...item, itemStyle: style(item.itemStyle) } : item)),
    ...(lit && { emphasis: { ...series.emphasis, itemStyle: { shadowBlur: 10, shadowColor: series.color?.slice?.(0, 7) } } }),
  };
};
// The timeline of states: round pieces with a gap between them.
const asStrip = (series, read) => ({
  ...series,
  renderItem: (...args) => {
    const drawn = series.renderItem(...args);
    const piece = drawn?.type === "group" ? drawn.children[0] : drawn;
    if (piece?.type === "rect") {
      const width = piece.shape.width > 6 ? piece.shape.width - 2 : piece.shape.width;
      const text = drawn.children?.[1];
      if (text) text.style = { ...text.style, x: text.style.x + 4, fontFamily: read("--ha-font-family-body") };
      piece.shape = { ...piece.shape, width, r: Math.min(5, width / 2) };
    }
    return drawn;
  },
});

customElements.whenDefined("ha-chart-base").then(({ prototype }) => {
  const { _createTheme: theme, _getSeries: list } = prototype;
  if (!theme || !list || theme.mozok) return;  // another version of Home Assistant, or the module is loaded twice
  const reader = (style) => (name) => style.getPropertyValue(name).trim();
  prototype._createTheme = function (style) {
    const made = theme.call(this, style);
    const read = reader(style);
    try { return read("--mozok-module") === "1" ? calmAxes(made, read) : made; } catch { return made; }
  };
  prototype._createTheme.mozok = true;
  prototype._getSeries = function () {
    const made = list.call(this);
    const read = reader(getComputedStyle(this));
    if (read("--mozok-module") !== "1" || !Array.isArray(made)) return made;
    // the band between minimum and maximum belongs to its line, an empty series is there for the legend only
    const mains = made.filter((s) => s.type === "line" && s.data?.length && !s.stack?.startsWith("band-")).length;
    const lit = read("--mozok-halo") === "1";
    try {
      return made.map((s) => (s.type === "line" ? asLine(s, mains, read) : s.type === "bar" ? asBar(s, lit)
        : s.type === "custom" && s.renderItem ? asStrip(s, read) : s));
    } catch { return made; }
  };
});

const graphs = {
  // marks in the legend are as pale as the bars were: their own shape once more makes them as strong
  "ha-chart-base": `
    .legend-toggle ha-svg-icon { filter: drop-shadow(0 0 0 rgb(from currentcolor r g b / 1)); }`,
  // small graphs in tiles are drawings, here styles are enough: the fill fades out downwards
  "hui-graph-base": `
    .line { opacity: 1; }
    .fill { opacity: 0.25; mask-image: linear-gradient(#000, transparent); }`,
};
