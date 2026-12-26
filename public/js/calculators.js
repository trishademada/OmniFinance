import { lineChart } from "./chart.js";
import { amortize, monthlyForGoal, payOff } from "./finance.js";
import { el } from "./layout.js";

const byId = (id) => document.getElementById(id);
const money = (n, digits = 0) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits });
const compact = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", notation: "compact" });

function duration(months) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const part = (n, unit) => (n ? `${n} ${unit}${n === 1 ? "" : "s"}` : "");
  return [part(years, "year"), part(rest, "month")].filter(Boolean).join(" ") || "0 months";
}

/** Read number inputs by name, or return null (and show why) if any is invalid. */
function read(form) {
  const problem = form.querySelector(".form-problem");
  const invalid = [...form.elements].find((input) => input.willValidate && !input.checkValidity());
  problem.textContent = invalid
    ? `Check "${invalid.getAttribute("aria-label") ?? invalid.labels[0].textContent}": ${invalid.validationMessage}`
    : "";
  // Hide the old answer, so it can't be mistaken for one that matches the inputs.
  form.closest(".row").classList.toggle("has-problem", Boolean(invalid));
  if (invalid) return null;
  return Object.fromEntries([...form.elements].filter((i) => i.name).map((i) => [i.name, Number(i.value)]));
}

const charts = new Map();
function drawBalances(id, label, series) {
  const months = Math.max(...series.map((s) => s.balances.length)) - 1;
  const inYears = months > 36;
  const options = {
    label,
    xName: "Month",
    zero: true,
    series: series.map((s) => ({ name: s.name, color: s.color, points: s.balances.map((y, x) => ({ x, y })) })),
    xTicks: (width) => {
      const unit = inYears ? 12 : 1;
      const wanted = Math.max(2, Math.floor(width / 90));
      const step = Math.ceil(months / unit / wanted) * unit;
      return Array.from({ length: Math.floor(months / step) + 1 }, (_, i) => i * step);
    },
    formatXTick: (x) => (x === 0 ? "Now" : inYears ? `Yr ${x / 12}` : `Mo ${x}`),
    formatX: (x) => (x === 0 ? "Now" : `Month ${x}`),
    formatY: (y) => money(y),
    formatYTick: compact,
  };
  if (charts.has(id)) charts.get(id)(options);
  else charts.set(id, lineChart(byId(id), options));
}

/* Budget */
const budget = byId("budget-form");
function renderBudget() {
  const v = read(budget);
  if (!v) return;
  const total = v.needs + v.wants + v.savings;
  const rows = [["Needs", v.needs, 0.5], ["Wants", v.wants, 0.3], ["Savings and extra debt payments", v.savings, 0.2]];
  byId("budget-rows").replaceChildren(...rows.map(([name, amount, guide]) =>
    el("tr", {}, el("th", { scope: "row", class: "fw-normal" }, name),
      el("td", {}, money(amount)),
      el("td", {}, `${Math.round((amount / v.income) * 100)}%`),
      el("td", {}, `${money(v.income * guide)} (${guide * 100}%)`))));
  const left = v.income - total;
  byId("budget-result").textContent = left === 0 ? "Every dollar has a job" : `${money(Math.abs(left))} ${left > 0 ? "left over" : "over budget"}`;
  byId("budget-note").textContent = left > 0
    ? "Decide where this goes before the month starts, or it tends to vanish."
    : left < 0 ? "You're planning to spend more than you bring home. Wants are usually the easiest place to cut." : "Your plan matches your take-home pay exactly.";
}
budget.addEventListener("input", renderBudget);

/* Debt payoff */
const debtForm = byId("debt-form");
const debtRows = byId("debt-rows");
let debtCount = 0;
function addDebt(name = "", balance = 1000, rate = 20, minimum = 35) {
  debtCount += 1;
  const n = debtCount;
  const cell = (label, attributes) => el("td", {}, el("input", { class: "form-control form-control-sm", "aria-label": `${label}, debt ${n}`, ...attributes }));
  debtRows.append(el("tr", {},
    cell("Name", { type: "text", value: name || `Debt ${n}`, maxlength: 30 }),
    cell("Balance", { type: "number", min: 0, max: 10000000, step: "any", required: true, value: balance }),
    cell("APR", { type: "number", min: 0, max: 100, step: "any", required: true, value: rate }),
    cell("Minimum payment", { type: "number", min: 0, max: 1000000, step: "any", required: true, value: minimum }),
    el("td", {}, el("button", {
      type: "button", class: "btn btn-sm btn-link", "aria-label": `Remove debt ${n}`,
      onclick: (event) => { event.target.closest("tr").remove(); renderDebt(); },
    }, "Remove"))));
}
function renderDebt() {
  const v = read(debtForm);
  if (!v) return;
  const debts = [...debtRows.children].map((row) => {
    const [, balance, rate, minimum] = [...row.querySelectorAll("input")].map((input) => Number(input.value));
    return { balance, rate, minimum };
  });
  const avalanche = payOff(debts, v.extra, "avalanche");
  const snowball = payOff(debts, v.extra, "snowball");
  const usable = avalanche && snowball && avalanche.months > 0;
  byId("debt-output").hidden = !usable;
  if (!usable) {
    byId("debt-result").textContent = debts.some((d) => d.balance > 0) ? "These payments never clear the debt" : "No debt to pay off";
    byId("debt-note").textContent = debts.some((d) => d.balance > 0) ? "Interest is growing as fast as you pay. Raise the extra payment." : "Add a debt to compare payoff plans.";
    return;
  }
  const saving = snowball.interest - avalanche.interest;
  byId("debt-result").textContent = `Debt-free in ${duration(avalanche.months)}`;
  byId("debt-note").textContent = saving >= 1
    ? `Paying the highest rate first saves ${money(saving)} in interest compared with the smallest balance first.`
    : "Both methods cost about the same for these debts, so pick the one you'll stick with.";
  byId("debt-compare").replaceChildren(...[["Avalanche (highest rate first)", avalanche], ["Snowball (smallest balance first)", snowball]].map(([name, plan]) =>
    el("tr", {}, el("th", { scope: "row", class: "fw-normal" }, name), el("td", {}, duration(plan.months)), el("td", {}, money(plan.interest)))));
  drawBalances("debt-chart", "Total debt remaining by month for each payoff method", [
    { name: "Avalanche", color: "var(--chart-1)", balances: avalanche.balances },
    { name: "Snowball", color: "var(--chart-2)", balances: snowball.balances },
  ]);
}
addDebt("Credit card", 9000, 26, 240);
addDebt("Personal loan", 4000, 9, 100);
addDebt("Car loan", 7800, 7, 210);
byId("add-debt").addEventListener("click", () => { addDebt(); renderDebt(); });
debtForm.addEventListener("input", renderDebt);

/* Loan */
const loan = byId("loan-form");
function renderLoan() {
  const v = read(loan);
  if (!v) return;
  const result = amortize(v.principal, v.rate, v.years * 12);
  byId("loan-result").textContent = `${money(result.payment, 2)} a month`;
  byId("loan-note").textContent = `You'd repay ${money(v.principal + result.totalInterest)} in total, including ${money(result.totalInterest)} of interest. Property tax, insurance and fees aren't included.`;
  drawBalances("loan-chart", "Loan balance remaining by month", [{ name: "Balance remaining", color: "var(--chart-1)", balances: result.balances }]);
}
loan.addEventListener("input", renderLoan);

/* Savings goal */
const goal = byId("goal-form");
function renderGoal() {
  const v = read(goal);
  if (!v) return;
  const monthly = monthlyForGoal(v.target, v.saved, v.rate, v.months);
  byId("goal-result").textContent = monthly ? `${money(monthly, 2)} a month` : "You're already on track";
  byId("goal-note").textContent = monthly
    ? `That reaches ${money(v.target)} in ${duration(v.months)}, starting from ${money(v.saved)}.`
    : `What you've saved reaches ${money(v.target)} by then without adding more.`;
  const balances = [v.saved];
  for (let i = 0; i < v.months; i += 1) balances.push(balances.at(-1) * (1 + v.rate / 1200) + monthly);
  drawBalances("goal-chart", "Savings balance by month", [{ name: "Savings", color: "var(--chart-1)", balances }]);
}
goal.addEventListener("input", renderGoal);

/* Tabs: draw a chart once its panel is visible, so it has a width to fill. */
const renderers = { debt: renderDebt, loan: renderLoan, goal: renderGoal, budget: renderBudget };
for (const form of document.querySelectorAll("form")) form.addEventListener("submit", (event) => event.preventDefault());
document.querySelectorAll("[data-bs-toggle=pill]").forEach((tab) =>
  tab.addEventListener("shown.bs.tab", () => {
    const name = tab.dataset.bsTarget.slice(1).replace("-panel", "");
    history.replaceState(null, "", `#${name}`);
    renderers[name]();
  }));
renderDebt();
const wanted = location.hash.slice(1);
if (wanted !== "debt" && Object.hasOwn(renderers, wanted)) {
  window.bootstrap.Tab.getOrCreateInstance(document.querySelector(`[data-bs-target="#${wanted}-panel"]`)).show();
}
