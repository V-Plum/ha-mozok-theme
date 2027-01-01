// Several statistics of one sensor. Home Assistant gives a colour to every sensor and draws its minimum and maximum in
// the same one, half transparent: three lines nobody can tell apart. With one sensor in the chart the colour is free to
// say which line is which; with several it still says which sensor.
const STATISTIC = /^(.+)-(mean|min|max|state|sum|change)$/;
const PLACE = { mean: 1, state: 1, max: 2, sum: 2, min: 3, change: 3 };  // number of the graph colour
const tellApart = (data, read) => {
  const shown = data.filter((s) => STATISTIC.test(s.id));
  const sensors = new Set(shown.map((s) => s.id.match(STATISTIC)[1]));
  if (shown.length < 2 || sensors.size !== 1) return;
  // the only other series is an empty one Home Assistant adds for the legend
  if (data.some((s) => !shown.includes(s) && !sensors.has(s.id))) return;
  const base = read("--graph-color-1").toLowerCase();
  for (const series of shown) {
    const line = series.type === "line";
    const now = String(series.color).toLowerCase(), strength = now.slice(7);
    // a colour chosen in the card stays, and so do the lines left out on purpose around a band (00)
    if (now.slice(0, 7) !== base || (line && strength === "00")) continue;
    const colour = read(`--graph-color-${PLACE[series.id.match(STATISTIC)[2]]}`);
    series.color = line ? colour : colour + strength;
    if (!line) series.itemStyle = { ...series.itemStyle, borderColor: colour + (series.itemStyle?.borderColor?.slice(7) ?? "") };
    // layers on top of each other; the band between minimum and maximum keeps the colour of the sensor
    if (line && series.stack === "band-stacked" && series.areaStyle) series.areaStyle = { ...series.areaStyle, color: `${colour}3F` };
  }
};

customElements.whenDefined("ha-chart-base").then(({ prototype }) => {
  const original = prototype.willUpdate;
  if (!original || original.mozok) return;  // the module may be loaded twice
  // before drawing, so that the lines, the legend and the tooltip agree
  prototype.willUpdate = function (changed) {
    try {
      if (changed.has("data") && Array.isArray(this.data) && this.data.length > 1) {
        const style = getComputedStyle(this);
        const read = (name) => style.getPropertyValue(name).trim();
        if (read("--mozok-module") === "1") tellApart(this.data, read);
      }
    } catch { /* another version of Home Assistant: its own colours stay */ }
    return original.call(this, changed);
  };
  prototype.willUpdate.mozok = true;
});
