import { lineChart } from "./chart.js";
import { el, formatDate, loadJson } from "./layout.js";

const byId = (id) => document.getElementById(id);
const DAY = 86_400_000;
const price = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const priceTick = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 ? 2 : 0 });
const time = (ds) => Date.parse(`${ds}T00:00:00Z`);

function monthTicks(from, to, width) {
  const months = [];
  const cursor = new Date(from);
  cursor.setUTCDate(1);
  for (;;) {
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    if (cursor.getTime() > to) break;
    months.push(cursor.getTime());
  }
  const every = Math.ceil(months.length / Math.max(2, Math.floor(width / 95)));
  return months.filter((_, i) => i % every === 0);
}

function chartOptions(data, ticker, days) {
  const last = ticker.history.at(-1);
  const from = days ? time(last.ds) - days * DAY : 0;
  const history = ticker.history.map((p) => ({ x: time(p.ds), y: p.y })).filter((p) => p.x >= from);
  const forecast = ticker.forecast.map((p) => ({ x: time(p.ds), y: p.yhat, lo: p.lower, hi: p.upper }));
  const start = history[0].x;
  const end = forecast.at(-1).x;
  return {
    label: `${ticker.name} price history and forecast`,
    xName: "Date",
    series: [
      { name: data.source === "prophet" ? "Actual price" : "Simulated price", color: "var(--chart-1)", points: history },
      { name: "Forecast", color: "var(--chart-2)", points: forecast },
    ],
    band: { name: `${data.intervalPercent}% range`, color: "var(--chart-2)", points: forecast },
    xTicks: (width) => monthTicks(start, end, width),
    formatXTick: (x) => new Date(x).toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" }),
    formatX: formatDate,
    formatY: price,
    formatYTick: priceTick,
  };
}

function describeAccuracy(ticker, horizon) {
  if (!ticker.metrics) return "No accuracy check yet, because this is simulated data.";
  const { mape, naiveMape, coverage } = ticker.metrics;
  const verdict = mape < naiveMape
    ? "Prophet did better than that simple guess in this one test."
    : "Prophet did no better than that simple guess in this test.";
  return `We hid the last ${horizon} days and forecast them. Prophet was off by ${mape}% on average; assuming the price never moved was off by ${naiveMape}%. ${verdict} The real price stayed inside the shaded range ${coverage}% of the time.`;
}

try {
  const data = await loadJson("data/forecasts.json");
  const select = byId("ticker");
  data.tickers.forEach((t, i) => select.append(el("option", { value: i }, t.name === t.symbol ? t.symbol : `${t.symbol}: ${t.name}`)));
  byId("simulated").hidden = data.source === "prophet";
  byId("generated").textContent = `Generated ${formatDate(data.generatedAt)}`;

  let update;
  const render = () => {
    const ticker = data.tickers[Number(select.value)];
    const days = Number(document.querySelector("input[name=range]:checked").value);
    const last = ticker.history.at(-1);
    const end = ticker.forecast.at(-1);
    byId("last-price").textContent = price(last.y);
    byId("last-date").textContent = formatDate(last.ds);
    byId("end-price").textContent = price(end.yhat);
    byId("end-date").textContent = formatDate(end.ds);
    byId("end-range").textContent = `${price(end.lower)} to ${price(end.upper)}`;
    byId("range-label").textContent = `${data.intervalPercent}% range on that date`;
    byId("accuracy").textContent = describeAccuracy(ticker, data.horizonDays);
    const options = chartOptions(data, ticker, days);
    if (update) update(options);
    else update = lineChart(byId("forecast-chart"), options);
  };
  byId("controls").addEventListener("change", render);
  byId("forecast").hidden = false;
  render();
} catch (error) {
  console.error(error);
  byId("load-error").hidden = false;
}
