// Writes SIMULATED data to data/forecasts.json so the forecast page works before
// Prophet has been run. Tickers are fictional on purpose: made-up prices should
// never sit next to a real company's name. forecasting/forecast.py replaces it.
import { mkdir, writeFile } from "node:fs/promises";

const DAY = 86_400_000;
const HORIZON = 90;
const Z80 = 1.2816; // 80% interval of a normal distribution

function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const isWeekday = (ms) => ![0, 6].includes(new Date(ms).getUTCDay());
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const round = (n) => Math.round(n * 100) / 100;

function simulate({ symbol, name, start, drift, volatility, seed }) {
  const random = seededRandom(seed);
  const normal = () =>
    Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const today = Math.floor(Date.now() / DAY) * DAY;

  let price = start;
  const history = [];
  for (let ms = today - 730 * DAY; ms <= today; ms += DAY) {
    if (!isWeekday(ms)) continue;
    price *= Math.exp(drift + volatility * normal());
    history.push({ ds: iso(ms), y: round(price) });
  }

  const forecast = [];
  let step = 0;
  for (let ms = today + DAY; ms <= today + HORIZON * DAY; ms += DAY) {
    if (!isWeekday(ms)) continue;
    step += 1;
    const middle = price * Math.exp(drift * step);
    const spread = Z80 * volatility * Math.sqrt(step);
    forecast.push({
      ds: iso(ms),
      yhat: round(middle),
      lower: round(middle * Math.exp(-spread)),
      upper: round(middle * Math.exp(spread)),
    });
  }
  return { symbol, name, history, forecast, metrics: null };
}

const output = {
  source: "simulated",
  generatedAt: new Date().toISOString(),
  horizonDays: HORIZON,
  intervalPercent: 80,
  tickers: [
    { symbol: "DEMO-A", name: "Steady example", start: 80, drift: 0.0004, volatility: 0.009, seed: 11 },
    { symbol: "DEMO-B", name: "Volatile example", start: 140, drift: 0.0003, volatility: 0.024, seed: 29 },
  ].map(simulate),
};

const dataDir = new URL("../public/data/", import.meta.url);
await mkdir(dataDir, { recursive: true });
await writeFile(new URL("forecasts.json", dataDir), JSON.stringify(output));
console.log("Wrote simulated data/forecasts.json");
