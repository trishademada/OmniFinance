import { LESSONS } from "./content.js";
import { lineChart } from "./chart.js";
import { grow } from "./finance.js";
import { renderLessonRows } from "./lesson-list.js";
import { subscribe } from "./store.js";
import "./layout.js";

const money = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compact = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", notation: "compact" });
const byId = (id) => document.getElementById(id);
const inputs = ["monthly", "rate", "years"].map(byId);

function chartOptions(rows, years) {
  return {
    label: "Savings balance compared with money paid in, by year",
    xName: "Year",
    zero: true,
    series: [
      { name: "Balance", color: "var(--chart-1)", points: rows.map((r) => ({ x: r.x, y: r.balance })) },
      { name: "Money you put in", color: "var(--chart-2)", points: rows.map((r) => ({ x: r.x, y: r.paid })) },
    ],
    xTicks: (width) => {
      const step = (years <= 10 ? 2 : years <= 25 ? 5 : 10) * (width < 520 ? 2 : 1);
      return Array.from({ length: Math.floor(years / step) + 1 }, (_, i) => i * step);
    },
    formatXTick: (x) => (x === 0 ? "Now" : `Yr ${x}`),
    formatX: (x) => (x === 0 ? "Now" : `Year ${x}`),
    formatY: money,
    formatYTick: compact,
  };
}

let update;
function render() {
  const [monthly, rate, years] = inputs.map((input) => Number(input.value));
  const rows = grow(monthly, rate, years);
  const { balance, paid } = rows.at(-1);
  byId("monthly-out").textContent = money(monthly);
  byId("rate-out").textContent = `${rate}%`;
  byId("years-out").textContent = `${years} years`;
  byId("total").textContent = money(balance);
  byId("breakdown").textContent = `You put in ${money(paid)}. Growth adds ${money(balance - paid)}.`;
  const options = chartOptions(rows, years);
  if (update) update(options);
  else update = lineChart(byId("growth-chart"), options);
}
inputs.forEach((input) => input.addEventListener("input", render));
render();

subscribe(({ progress }) =>
  renderLessonRows(byId("lessons"), {
    lessons: LESSONS.slice(0, 3),
    href: (lesson) => `learn.html?lesson=${lesson.id}`,
    status: (lesson) => (progress.lessons[lesson.id] ? { text: "✓ Read", done: true } : { text: `${lesson.minutes} min` }),
  }));
