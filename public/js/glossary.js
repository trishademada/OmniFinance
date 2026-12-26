import { findLesson } from "./content.js";
import { el } from "./layout.js";

// [term, meaning, lesson id]
const TERMS = [
  ["401(k)", "A US retirement account offered through an employer and funded from your pay.", "retirement"],
  ["Amortization", "Paying off a loan in regular payments that cover interest and principal.", "loans-mortgages"],
  ["APR", "Annual percentage rate: the yearly cost of borrowing, including certain fees.", "loans-mortgages"],
  ["APY", "Annual percentage yield: what savings earn in a year, including compounding.", "emergency-fund"],
  ["Avalanche method", "Paying extra toward your highest-rate debt first.", "credit-debt"],
  ["Bond", "A loan you make to a government or company in return for interest.", "investing"],
  ["Compounding", "Earning returns on your earlier returns.", "investing"],
  ["CPI", "Consumer Price Index: a measure of how prices paid by consumers change.", "inflation"],
  ["Credit utilization", "The share of your credit limit you're using.", "credit-debt"],
  ["Deductible", "What you pay toward an insurance claim before the insurer pays.", "insurance"],
  ["Diversification", "Spreading money across many investments to limit the harm from any one.", "investing"],
  ["Effective tax rate", "Your total tax divided by your income.", "taxes"],
  ["Emergency fund", "Cash kept aside for costs you couldn't plan for.", "emergency-fund"],
  ["Expense ratio", "The yearly fee a fund charges, as a percentage of what you hold.", "investing"],
  ["FDIC insurance", "US protection for bank deposits, up to a limit, if an insured bank fails.", "emergency-fund"],
  ["Grace period", "The time after a card statement when you can pay in full without interest on purchases.", "credit-debt"],
  ["Index fund", "A fund that aims to match a market index.", "investing"],
  ["Inflation", "A general rise in prices, which lowers what money can buy.", "inflation"],
  ["IRA", "A US retirement account you open yourself.", "retirement"],
  ["Marginal tax rate", "The rate charged on your next dollar of income.", "taxes"],
  ["Nominal return", "A return before allowing for inflation.", "inflation"],
  ["Premium", "What you pay to have an insurance policy.", "insurance"],
  ["Principal", "The amount borrowed or invested, before interest.", "loans-mortgages"],
  ["Real return", "A return after allowing for inflation.", "inflation"],
  ["Roth", "A retirement account funded after tax, with tax-free qualified withdrawals.", "retirement"],
  ["Rule of 72", "Divide 72 by a yearly return to estimate the years needed to double.", "investing"],
  ["Sinking fund", "Money set aside each month for a known future bill.", "budgeting"],
  ["Snowball method", "Paying extra toward your smallest debt first.", "credit-debt"],
  ["Tax credit", "An amount taken directly off the tax you owe.", "taxes"],
  ["Tax deduction", "An amount taken off the income that gets taxed.", "taxes"],
  ["Vesting", "The schedule on which employer contributions become fully yours.", "retirement"],
];

const input = document.getElementById("search");
const list = document.getElementById("terms");
const count = document.getElementById("count");

function render() {
  const query = input.value.trim().toLowerCase();
  const shown = TERMS.filter(([term, meaning]) => `${term} ${meaning}`.toLowerCase().includes(query));
  count.textContent = shown.length === 1 ? "1 term" : `${shown.length} terms`;
  list.replaceChildren(...shown.map(([term, meaning, id]) =>
    el("div", { class: "term" },
      el("dt", {}, term),
      el("dd", {}, `${meaning} `, el("a", { href: `learn.html?lesson=${id}` }, findLesson(id).topic, " lesson")))));
  if (!shown.length) list.replaceChildren(el("p", {}, "No terms match. Try a shorter word."));
}
input.addEventListener("input", render);
render();
