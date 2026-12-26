// Pure money maths, with no page code, so tests/ can check it directly.

const MAX_MONTHS = 1200;

/** Year-end balances with a deposit at the end of every month. */
export function grow(monthly, ratePercent, years) {
  const rate = ratePercent / 1200;
  const rows = [{ x: 0, balance: 0, paid: 0 }];
  let balance = 0;
  for (let month = 1; month <= years * 12; month += 1) {
    balance = balance * (1 + rate) + monthly;
    if (month % 12 === 0) rows.push({ x: month / 12, balance, paid: monthly * month });
  }
  return rows;
}

/** Fixed monthly payment that clears a loan, with the balance after each month. */
export function amortize(principal, ratePercent, months) {
  const rate = ratePercent / 1200;
  const payment = rate === 0 ? principal / months : (principal * rate) / (1 - (1 + rate) ** -months);
  const balances = [principal];
  let balance = principal;
  for (let month = 1; month <= months; month += 1) {
    balance = month === months ? 0 : balance * (1 + rate) - payment;
    balances.push(balance);
  }
  return { payment, balances, totalInterest: payment * months - principal };
}

/** Monthly deposit needed to reach a target, given what is saved already. */
export function monthlyForGoal(target, saved, ratePercent, months) {
  const rate = ratePercent / 1200;
  const missing = target - saved * (1 + rate) ** months;
  if (missing <= 0) return 0;
  return rate === 0 ? missing / months : (missing * rate) / ((1 + rate) ** months - 1);
}

/**
 * Pay off debts [{ balance, rate, minimum }] with a constant monthly budget of
 * every minimum plus `extra`. As debts clear, their minimums roll into the next.
 * Returns null when the budget can never clear them.
 */
export function payOff(debts, extra, strategy) {
  const open = debts.filter((d) => d.balance > 0).map((d) => ({ ...d }));
  const budget = open.reduce((sum, d) => sum + d.minimum, 0) + extra;
  open.sort(strategy === "avalanche"
    ? (a, b) => b.rate - a.rate || a.balance - b.balance
    : (a, b) => a.balance - b.balance || b.rate - a.rate);

  const total = () => open.reduce((sum, d) => sum + d.balance, 0);
  const balances = [total()];
  let interest = 0;
  while (balances.at(-1) > 0.005) {
    if (balances.length > MAX_MONTHS) return null;
    for (const debt of open) {
      const added = (debt.balance * debt.rate) / 1200;
      debt.balance += added;
      interest += added;
    }
    let left = budget;
    const pay = (debt, amount) => {
      const paid = Math.min(debt.balance, amount, left);
      debt.balance -= paid;
      left -= paid;
    };
    for (const debt of open) pay(debt, debt.minimum);
    for (const debt of open) pay(debt, left);
    balances.push(total());
  }
  return { months: balances.length - 1, interest, balances };
}
