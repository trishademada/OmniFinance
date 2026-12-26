import assert from "node:assert/strict";
import test from "node:test";
import { LESSONS } from "../public/js/content.js";
import { amortize, grow, monthlyForGoal, payOff } from "../public/js/finance.js";
import { nextStep, summarize } from "../public/js/progress.js";
import { clean, mergeProgress } from "../public/js/store.js";

const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not close to ${expected}`);

test("growth matches the annuity formula", () => {
  const rate = 0.06 / 12;
  near(grow(200, 6, 25).at(-1).balance, (200 * ((1 + rate) ** 300 - 1)) / rate);
  assert.equal(grow(100, 0, 5).at(-1).balance, 6000);
});

test("loan payment matches a known mortgage and ends at zero", () => {
  const loan = amortize(300000, 6, 360);
  near(loan.payment, 1798.65);
  assert.equal(loan.balances.length, 361);
  assert.equal(loan.balances.at(-1), 0);
  near(loan.balances.at(-2) * 1.005, loan.payment);
  assert.equal(amortize(1200, 0, 12).payment, 100);
});

test("the figures quoted in the loans lesson are right", () => {
  const body = LESSONS.find((l) => l.id === "loans-mortgages").body;
  for (const months of [36, 72]) {
    const loan = amortize(20000, 7, months);
    assert.ok(body.includes(`$${Math.round(loan.payment)} a month`), `payment ${loan.payment}`);
    assert.ok(body.includes(`$${Math.round(loan.totalInterest).toLocaleString("en-US")}`), `interest ${loan.totalInterest}`);
  }
});

test("saving the suggested amount reaches the goal", () => {
  const monthly = monthlyForGoal(10000, 1500, 4, 24);
  let balance = 1500;
  for (let i = 0; i < 24; i += 1) balance = balance * (1 + 4 / 1200) + monthly;
  near(balance, 10000);
  assert.equal(monthlyForGoal(1000, 2000, 4, 12), 0);
  assert.equal(monthlyForGoal(1200, 0, 0, 12), 100);
});

test("one debt paid by minimum behaves like a loan", () => {
  const loan = amortize(5000, 12, 24);
  const plan = payOff([{ balance: 5000, rate: 12, minimum: loan.payment + 0.001 }], 0, "avalanche");
  assert.equal(plan.months, 24);
  near(plan.interest, loan.totalInterest, 0.1);
});

test("avalanche never costs more interest than snowball", () => {
  const debts = [
    { balance: 4500, rate: 24, minimum: 120 },
    { balance: 900, rate: 18, minimum: 35 },
    { balance: 7800, rate: 7, minimum: 210 },
  ];
  for (const extra of [0, 100, 500]) {
    assert.ok(payOff(debts, extra, "avalanche").interest <= payOff(debts, extra, "snowball").interest + 0.01);
  }
});

test("a debt that can't be cleared returns null", () => {
  assert.equal(payOff([{ balance: 10000, rate: 24, minimum: 100 }], 0, "avalanche"), null);
});

test("lessons and quizzes are complete", () => {
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
  for (const lesson of LESSONS) {
    assert.equal(lesson.quiz.length, 5, lesson.id);
    for (const question of lesson.quiz) {
      assert.equal(new Set(question.options).size, 4, question.q);
      assert.ok(question.why, question.q);
    }
  }
});

test("guest progress merges into an account without losing the best score", () => {
  const merged = mergeProgress(
    { lessons: { a: true }, quizzes: { t: { best: 4, total: 5, attempts: 2 } } },
    { lessons: { b: true }, quizzes: { t: { best: 3, total: 5, attempts: 1 }, u: { best: 5, total: 5, attempts: 1 } } },
  );
  assert.deepEqual(merged.lessons, { a: true, b: true });
  assert.deepEqual(merged.quizzes.t, { best: 4, total: 5, attempts: 3 });
  assert.equal(merged.quizzes.u.best, 5);
});

test("damaged saved data is dropped instead of breaking the page", () => {
  const none = { lessons: {}, quizzes: {} };
  for (const bad of [null, [], {}, { lessons: null, quizzes: null }, { quizzes: { t: null, u: { best: "x" } } }]) {
    assert.deepEqual(clean(bad), none);
  }
  const good = { lessons: { a: true }, quizzes: { t: { best: 1, total: 5, attempts: 1 } } };
  assert.deepEqual(clean(good), good);
});

test("no payoff plan loses money or goes negative", () => {
  for (let i = 1; i <= 200; i += 1) {
    const debts = [{ balance: 137 * i, rate: i % 30, minimum: 25 + 6 * i }, { balance: 90 * i, rate: (i * 7) % 28, minimum: 20 + 3 * i }];
    const plan = payOff(debts, i, "snowball");
    const budget = debts[0].minimum + debts[1].minimum + i;
    assert.ok(plan.balances.every((b) => b >= 0));
    assert.ok(227 * i + plan.interest <= budget * plan.months + 0.05);
  }
});

test("the dashboard summary and suggestion follow progress", () => {
  const lessons = LESSONS.slice(0, 2);
  const [a, b] = lessons.map((l) => l.id);
  const none = { lessons: {}, quizzes: {} };
  assert.equal(summarize(lessons, none).average, null);
  assert.deepEqual([nextStep(lessons, none).lesson.id, nextStep(lessons, none).page], [a, "learn"]);

  const started = { lessons: { [a]: true }, quizzes: {} };
  assert.equal(nextStep(lessons, started).page, "quiz");
  assert.equal(summarize(lessons, started).percent, 25);

  const done = { lessons: { [a]: true, [b]: true }, quizzes: { [a]: { best: 5, total: 5 }, [b]: { best: 3, total: 5 } } };
  assert.equal(nextStep(lessons, done).lesson.id, b);
  assert.equal(summarize(lessons, done).average, 80);
  done.quizzes[b].best = 5;
  assert.equal(nextStep(lessons, done), null);
});
