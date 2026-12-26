// Dependency-free SVG line chart with an optional range band, crosshair + tooltip
// (mouse, touch and arrow keys), a legend and a table view.
const NS = "http://www.w3.org/2000/svg";

function svg(tag, attributes = {}, text) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

function html(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function niceTicks(min, max, count = 5) {
  const rough = (max - min) / count || 1;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough);
  const start = Math.floor(min / step) * step;
  const ticks = [];
  for (let i = 0; ; i += 1) {
    ticks.push(start + i * step);
    if (i > 0 && ticks.at(-1) >= max) return ticks; // two or more, even for a flat line
  }
}

/**
 * options: {
 *   label, xName, series: [{ name, color, points: [{ x, y }] }],
 *   band: { name, color, points: [{ x, lo, hi }] } | undefined,
 *   xTicks: (width) => number[], formatXTick, formatX, formatY, formatYTick, zero
 * }
 * Returns update(options) so callers can redraw with new data.
 */
export function lineChart(container, initial) {
  let options = initial;
  let tableOpen = false;

  function draw() {
    const width = Math.max(container.clientWidth, 280);
    const height = width < 520 ? 260 : 340;
    const margin = { top: 14, right: 16, bottom: 30, left: 60 };
    const { series, band } = options;

    const allY = [
      ...series.flatMap((s) => s.points.map((p) => p.y)),
      ...(band ? band.points.flatMap((p) => [p.lo, p.hi]) : []),
    ];
    const xs = [...new Set(series.flatMap((s) => s.points.map((p) => p.x)))].sort((a, b) => a - b);
    const [xMin, xMax] = [xs[0], xs.at(-1)];
    const yTicks = niceTicks(options.zero ? 0 : Math.min(...allY), Math.max(...allY));
    const [yMin, yMax] = [yTicks[0], yTicks.at(-1)];
    const px = (x) => margin.left + ((x - xMin) / (xMax - xMin || 1)) * (width - margin.left - margin.right);
    const py = (y) => height - margin.bottom - ((y - yMin) / (yMax - yMin)) * (height - margin.top - margin.bottom);

    const root = svg("svg", {
      viewBox: `0 0 ${width} ${height}`, width, height,
      role: "img", tabindex: "0",
      "aria-label": `${options.label}. Use the left and right arrow keys to read values.`,
    });

    for (const tick of yTicks) {
      root.append(
        svg("line", { x1: margin.left, x2: width - margin.right, y1: py(tick), y2: py(tick), class: "chart-grid" }),
        svg("text", { x: margin.left - 8, y: py(tick) + 4, "text-anchor": "end", class: "chart-tick" }, options.formatYTick(tick)),
      );
    }
    for (const tick of options.xTicks(width)) {
      if (tick < xMin || tick > xMax) continue;
      const near = px(tick) > width - margin.right - 24;
      root.append(svg("text", { x: px(tick), y: height - 8, "text-anchor": near ? "end" : "middle", class: "chart-tick" }, options.formatXTick(tick)));
    }

    if (band) {
      const top = band.points.map((p) => `${px(p.x)},${py(p.hi)}`);
      const bottom = band.points.map((p) => `${px(p.x)},${py(p.lo)}`).reverse();
      root.append(svg("polygon", { points: [...top, ...bottom].join(" "), fill: band.color, "fill-opacity": 0.14 }));
    }
    for (const s of series) {
      root.append(svg("polyline", {
        points: s.points.map((p) => `${px(p.x)},${py(p.y)}`).join(" "),
        fill: "none", stroke: s.color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round",
      }));
    }

    const crosshair = svg("g", { visibility: "hidden" });
    root.append(crosshair);
    const plot = html("div", "chart-plot");
    const tooltip = html("div", "chart-tooltip");
    tooltip.hidden = true;
    tooltip.setAttribute("role", "status");
    plot.append(root, tooltip);

    const lookup = series.map((s) => new Map(s.points.map((p) => [p.x, p.y])));
    const bandLookup = new Map(band?.points.map((p) => [p.x, p]) ?? []);
    let active = -1;

    function show(index) {
      active = Math.max(0, Math.min(xs.length - 1, index));
      const x = xs[active];
      crosshair.replaceChildren(svg("line", { x1: px(x), x2: px(x), y1: margin.top, y2: height - margin.bottom, class: "chart-cross" }));
      tooltip.replaceChildren(html("div", "chart-tooltip-title", options.formatX(x)));
      series.forEach((s, i) => {
        const y = lookup[i].get(x);
        if (y === undefined) return;
        crosshair.append(svg("circle", { cx: px(x), cy: py(y), r: 4.5, fill: s.color, stroke: "#fff", "stroke-width": 2 }));
        const row = html("div", "chart-tooltip-row");
        const key = html("span", "chart-key");
        key.style.background = s.color;
        row.append(key, html("strong", "", options.formatY(y)), html("span", "", s.name));
        tooltip.append(row);
      });
      const range = bandLookup.get(x);
      if (range) tooltip.append(html("div", "", `${band.name}: ${options.formatY(range.lo)} to ${options.formatY(range.hi)}`));
      crosshair.setAttribute("visibility", "visible");
      tooltip.hidden = false;
      const left = px(x) + 14;
      tooltip.style.left = `${left + tooltip.offsetWidth > width ? Math.max(0, px(x) - tooltip.offsetWidth - 14) : left}px`;
    }
    function hide() {
      crosshair.setAttribute("visibility", "hidden");
      tooltip.hidden = true;
    }

    root.addEventListener("pointermove", (event) => {
      const box = root.getBoundingClientRect();
      const target = ((event.clientX - box.left) / box.width) * width;
      let best = 0;
      xs.forEach((x, i) => {
        if (Math.abs(px(x) - target) < Math.abs(px(xs[best]) - target)) best = i;
      });
      show(best);
    });
    root.addEventListener("pointerleave", hide);
    root.addEventListener("blur", hide);
    root.addEventListener("keydown", (event) => {
      const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!move) return;
      event.preventDefault();
      show(active < 0 ? xs.length - 1 : active + move);
    });

    const legend = html("div", "chart-legend");
    for (const s of series) {
      const item = html("span");
      const key = html("span", "chart-key");
      key.style.background = s.color;
      item.append(key, s.name);
      legend.append(item);
    }
    if (band) {
      const item = html("span");
      const key = html("span", "chart-key chart-key-band");
      key.style.background = band.color;
      item.append(key, band.name);
      legend.append(item);
    }

    const details = html("details", "chart-table");
    details.open = tableOpen;
    details.append(html("summary", "", "View as table"));
    const fillTable = () => {
      if (details.querySelector("table")) return;
      const wrap = html("div", "chart-table-scroll");
      wrap.tabIndex = 0;
      const table = html("table", "table table-sm");
      const head = html("tr");
      for (const name of [options.xName, ...series.map((s) => s.name), ...(band ? [band.name] : [])]) {
        const cell = html("th", "", name);
        cell.scope = "col";
        head.append(cell);
      }
      const body = html("tbody");
      for (const x of xs) {
        const row = html("tr");
        row.append(html("td", "", options.formatX(x)));
        for (const map of lookup) row.append(html("td", "", map.has(x) ? options.formatY(map.get(x)) : ""));
        if (band) {
          const range = bandLookup.get(x);
          row.append(html("td", "", range ? `${options.formatY(range.lo)} to ${options.formatY(range.hi)}` : ""));
        }
        body.append(row);
      }
      const thead = html("thead");
      thead.append(head);
      table.append(thead, body);
      wrap.append(table);
      details.append(wrap);
    };
    if (tableOpen) fillTable();
    details.addEventListener("toggle", () => {
      tableOpen = details.open;
      if (tableOpen) fillTable();
    });

    container.replaceChildren(legend, plot, details);
  }

  draw();
  let lastWidth = container.clientWidth;
  new ResizeObserver(() => {
    if (container.clientWidth === lastWidth) return;
    lastWidth = container.clientWidth;
    draw();
  }).observe(container);

  return (next) => {
    options = next;
    draw();
  };
}
