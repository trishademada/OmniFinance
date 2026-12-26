// Lessons and quizzes. `body` is trusted HTML written by us; quiz text is plain.
// In every question the FIRST option is the correct one; the quiz page shuffles.
import { MORE_LESSONS } from "./content-more.js";

export const LESSONS = [
  {
    id: "budgeting",
    title: "Budgeting that survives a bad month",
    topic: "Budgeting",
    minutes: 4,
    summary: "Split take-home pay into needs, wants and savings, and plan for bills that don't arrive monthly.",
    body: `
      <p>A budget is a plan for money you haven't spent yet. Start with <strong>take-home pay</strong>: what lands in your account after taxes and deductions, not your salary.</p>
      <h2>A starting split: 50/30/20</h2>
      <ul>
        <li><strong>50% needs:</strong> rent, groceries, utilities, insurance, minimum debt payments.</li>
        <li><strong>30% wants:</strong> eating out, subscriptions, travel.</li>
        <li><strong>20% savings and extra debt payments.</strong></li>
      </ul>
      <p>On $3,000 a month that is $1,500, $900 and $600. It's a rule of thumb. If rent is high where you live, needs may take 60% or more, and the other two shrink to fit.</p>
      <h2>Fixed, variable and irregular costs</h2>
      <p>Fixed costs, like rent, stay the same. Variable costs, like groceries, move around. The ones that break budgets are <strong>irregular</strong>: car repairs, annual renewals, gifts. Add up a year of them, divide by 12, and set that amount aside each month. This is called a sinking fund.</p>
      <h2>Try it</h2>
      <p>List last month's spending from your bank statement and label each line need, want or saving. Compare the totals with the split above before you change anything.</p>`,
    quiz: [
      { q: "Which income figure should a personal budget start from?", options: ["Take-home pay after taxes and deductions", "Gross annual salary", "Salary plus your credit limit", "Expected bonus income"], why: "You can only spend what actually reaches your account." },
      { q: "Under 50/30/20, how much of $4,000 take-home pay goes to savings and extra debt payments?", options: ["$800", "$1,200", "$2,000", "$400"], why: "20% of $4,000 is $800." },
      { q: "Car insurance costs $600, billed once a year. How much should you set aside each month?", options: ["$50", "$60", "$100", "Nothing until the bill arrives"], why: "$600 ÷ 12 = $50. Spreading an irregular bill is what a sinking fund does." },
      { q: "Which of these is a variable expense?", options: ["Groceries", "A fixed-rate car loan payment", "Rent on a 12-month lease", "A flat-fee gym membership"], why: "Grocery spending changes month to month. The others are set amounts." },
      { q: "Your needs take up 62% of your pay. What does that mean?", options: ["Wants and savings must fit in the other 38%", "Your budget has failed", "You should stop saving entirely", "You should put needs on a credit card"], why: "50/30/20 is a guide. The shares can move as long as the total stays within 100%." },
    ],
  },
  {
    id: "emergency-fund",
    title: "Building an emergency fund",
    topic: "Saving",
    minutes: 3,
    summary: "How much to keep, where to keep it, and what counts as an emergency.",
    body: `
      <p>An emergency fund is cash set aside for costs you couldn't plan: a lost job, a medical bill, a broken boiler. It keeps a bad week from turning into credit-card debt.</p>
      <h2>How much</h2>
      <p>A common target is <strong>three to six months of essential expenses</strong>. Count essentials only, not your whole income. If that feels far away, aim for $500 to $1,000 first; it covers many everyday surprises.</p>
      <h2>Where to keep it</h2>
      <p>Pick somewhere safe and quick to reach, such as a high-yield savings account. In the US, FDIC insurance covers up to <strong>$250,000 per depositor, per insured bank, per ownership category</strong>. Shares are a poor home for this money because they can fall just when you need to sell.</p>
      <h2>Compare accounts by APY</h2>
      <p><strong>APY</strong> (annual percentage yield) includes compounding, so it shows what you'd earn over a year and lets you compare accounts fairly.</p>
      <h2>Make it automatic</h2>
      <p>Schedule a transfer for payday. Saving $40 a week builds $2,080 in a year before interest.</p>`,
    quiz: [
      { q: "Your essentials cost $2,000 a month. What is a three-month emergency fund?", options: ["$6,000", "$2,000", "$12,000", "$3,000"], why: "3 × $2,000 = $6,000." },
      { q: "Which is the best place for an emergency fund?", options: ["An insured high-yield savings account", "Shares in one company", "A retirement account", "A five-year locked deposit"], why: "Emergency money needs to be safe and quick to reach." },
      { q: "What does APY include that a simple interest rate doesn't?", options: ["The effect of compounding", "Account fees", "Inflation", "Taxes on interest"], why: "APY reflects compounding over a year. It doesn't subtract fees, tax or inflation." },
      { q: "What is the standard FDIC insurance limit?", options: ["$250,000 per depositor, per bank, per ownership category", "$100,000 per account", "$250,000 per person across all banks", "Unlimited at any bank"], why: "The limit applies separately at each insured bank and for each ownership category." },
      { q: "Which is the best use of an emergency fund?", options: ["Rent after an unexpected layoff", "A discounted holiday", "Annual car insurance you knew was due", "A new phone release"], why: "Predictable bills belong in a sinking fund. The emergency fund is for the unplanned." },
    ],
  },
  {
    id: "credit-debt",
    title: "Credit scores and paying off debt",
    topic: "Credit",
    minutes: 5,
    summary: "What moves a score, what card interest really costs, and two ways to clear balances.",
    body: `
      <p>A credit score estimates how likely you are to repay on time. Lenders use it to decide whether to lend and at what rate.</p>
      <h2>What goes into a FICO score</h2>
      <ul>
        <li><strong>35%</strong> payment history</li>
        <li><strong>30%</strong> amounts owed, including how much of your limits you use</li>
        <li><strong>15%</strong> length of credit history</li>
        <li><strong>10%</strong> new credit</li>
        <li><strong>10%</strong> mix of credit types</li>
      </ul>
      <p>Paying on time and keeping balances low cover almost two-thirds of it. <strong>Utilization</strong> is your balance divided by your limit; $300 on a $1,000 limit is 30%. Lower is generally better.</p>
      <h2>What a balance costs</h2>
      <p>A $2,000 balance at 24% APR adds about $40 of interest in the first month (24% ÷ 12 = 2%). If you pay the full statement balance by the due date, most cards charge no interest on purchases.</p>
      <h2>Two ways to pay off several debts</h2>
      <ul>
        <li><strong>Avalanche:</strong> put extra money toward the highest rate first. This costs the least interest.</li>
        <li><strong>Snowball:</strong> put extra money toward the smallest balance first. Quick wins can help you keep going.</li>
      </ul>
      <p>Either way, keep making the minimum payment on every other debt.</p>`,
    quiz: [
      { q: "Which factor carries the most weight in a FICO score?", options: ["Payment history", "Length of credit history", "Credit mix", "Your income"], why: "Payment history is 35%. Income isn't part of the score." },
      { q: "You owe $450 on a card with a $1,500 limit. What is your utilization?", options: ["30%", "45%", "15%", "3.3%"], why: "$450 ÷ $1,500 = 30%." },
      { q: "Which payoff method costs the least interest overall?", options: ["Avalanche: highest rate first", "Snowball: smallest balance first", "Paying only the minimums", "Splitting extra money evenly"], why: "Clearing the most expensive debt first cuts interest fastest." },
      { q: "Roughly how much interest does $1,000 at 24% APR add in one month?", options: ["$20", "$240", "$2", "$24"], why: "24% a year is about 2% a month, and 2% of $1,000 is $20." },
      { q: "How do you usually avoid interest on card purchases?", options: ["Pay the full statement balance by the due date", "Pay the minimum on time", "Keep a small balance each month", "Pay half the balance early"], why: "Paying in full keeps the grace period. Carrying a balance costs interest and doesn't help your score." },
    ],
  },
  {
    id: "investing",
    title: "Investing and compound growth",
    topic: "Investing",
    minutes: 5,
    summary: "Why time matters, what diversification does, and how fees eat into returns.",
    body: `
      <p>Investing means buying assets you expect to grow or pay income. Returns aren't guaranteed, and you can lose money.</p>
      <h2>Compounding</h2>
      <p>Compounding is earning returns on past returns. For a quick estimate, use the <strong>Rule of 72</strong>: divide 72 by the yearly return to get the years needed to double. At 6%, that is about 12 years.</p>
      <h2>The main building blocks</h2>
      <ul>
        <li><strong>Shares</strong> are part-ownership of a company. They offer higher potential growth with bigger swings.</li>
        <li><strong>Bonds</strong> are loans to a government or company. They are usually steadier, with lower expected returns.</li>
        <li><strong>Funds</strong> hold many shares or bonds at once. An index fund tracks a market instead of trying to beat it.</li>
      </ul>
      <h2>Diversification</h2>
      <p>Spreading money across many companies and asset types limits the damage any one of them can do. It doesn't protect you when the whole market falls.</p>
      <h2>Fees</h2>
      <p>A fund's <strong>expense ratio</strong> is charged every year. On $10,000, 0.05% costs $5 a year and 1% costs $100, and the gap compounds too.</p>
      <h2>Time horizon</h2>
      <p>Money you'll need within a few years generally doesn't belong in shares, because there may not be time to recover from a drop.</p>`,
    quiz: [
      { q: "By the Rule of 72, how long does money take to double at 8% a year?", options: ["About 9 years", "About 8 years", "About 12 years", "About 5 years"], why: "72 ÷ 8 = 9." },
      { q: "What does diversification protect you from?", options: ["One investment doing serious damage to the whole", "Every kind of loss", "Market-wide falls", "Paying fund fees"], why: "It reduces the risk tied to single companies. The whole market can still fall." },
      { q: "A fund has a 1% expense ratio. What does $10,000 invested cost per year?", options: ["About $100", "About $10", "About $1", "About $1,000"], why: "1% of $10,000 is $100, charged every year." },
      { q: "What is a bond?", options: ["A loan you make to a government or company", "Part-ownership of a company", "An insured savings account", "A fund that tracks an index"], why: "Bond issuers borrow from investors and pay interest." },
      { q: "You need the money for a house deposit in 18 months. What is the main problem with putting it in shares?", options: ["There may not be time to recover from a fall", "Shares can't be sold within two years", "Shares never pay income", "Deposits can't come from investments"], why: "A short horizon leaves little time for a rebound." },
    ],
  },
  {
    id: "taxes",
    title: "How income tax brackets work",
    topic: "Taxes",
    minutes: 4,
    summary: "Marginal and effective rates, deductions and credits, and what a refund really is.",
    body: `
      <p>US federal income tax is <strong>marginal</strong>: each rate applies only to the income inside its bracket. A raise that moves you into a higher bracket doesn't raise the tax on the income below it.</p>
      <h2>A worked example</h2>
      <p>These brackets are made up to keep the numbers simple: 10% on the first $10,000 and 20% above that. With $15,000 of taxable income you pay $1,000 on the first part and $1,000 on the remaining $5,000. That's $2,000 in total.</p>
      <ul>
        <li>Your <strong>marginal rate</strong> is 20%, the rate on your next dollar.</li>
        <li>Your <strong>effective rate</strong> is about 13.3%, or $2,000 ÷ $15,000.</li>
      </ul>
      <h2>Deductions and credits</h2>
      <p>A <strong>deduction</strong> lowers the income that gets taxed. A <strong>credit</strong> lowers the tax itself. At a 20% marginal rate, a $1,000 deduction saves $200, while a $1,000 credit saves up to $1,000.</p>
      <h2>Refunds</h2>
      <p>A refund usually means too much was withheld from your pay during the year, and you're getting it back. Some refundable credits can also add to it.</p>
      <p>Actual brackets change yearly. Check <a href="https://www.irs.gov" rel="noopener">irs.gov</a> for current figures.</p>`,
    quiz: [
      { q: "A raise moves you into a higher tax bracket. What gets taxed at the higher rate?", options: ["Only the income above the bracket threshold", "All of your income", "Only your savings", "Nothing until next year"], why: "Each rate applies only to the income inside its bracket." },
      { q: "With 10% on the first $10,000 and 20% above, what is the tax on $20,000?", options: ["$3,000", "$4,000", "$2,000", "$6,000"], why: "$1,000 on the first $10,000 plus $2,000 on the next $10,000." },
      { q: "Your marginal rate is 20%. Which saves you more?", options: ["A $1,000 tax credit you can fully use", "A $1,000 deduction", "They save the same", "Neither saves anything"], why: "The credit cuts tax by $1,000. The deduction saves 20% of $1,000, or $200." },
      { q: "What is an effective tax rate?", options: ["Total tax divided by income", "The rate on your next dollar", "The highest bracket that exists", "The rate before deductions"], why: "It's your average rate, and it is usually lower than your marginal rate." },
      { q: "What does a tax refund usually mean?", options: ["Too much was withheld from your pay", "You earned a government bonus", "You paid no tax", "Your tax rate fell"], why: "Most refunds return your own overpayment." },
    ],
  },
  {
    id: "retirement",
    title: "Retirement accounts and employer match",
    topic: "Retirement",
    minutes: 4,
    summary: "401(k)s, IRAs, traditional versus Roth, and why the match comes first.",
    body: `
      <p>Retirement accounts are wrappers that give investments tax advantages. What you hold inside them, often funds, is a separate choice.</p>
      <h2>Two common US accounts</h2>
      <ul>
        <li>A <strong>401(k)</strong> is offered by an employer and funded from your pay.</li>
        <li>An <strong>IRA</strong> is one you open yourself.</li>
      </ul>
      <h2>Traditional or Roth</h2>
      <ul>
        <li><strong>Traditional:</strong> contributions are often pre-tax, and withdrawals in retirement are taxed.</li>
        <li><strong>Roth:</strong> contributions are made after tax, and qualified withdrawals are tax-free.</li>
      </ul>
      <p>Roth tends to suit people who expect a higher tax rate later. Traditional tends to suit those who expect a lower one.</p>
      <h2>Employer match</h2>
      <p>Suppose your employer matches 50% of what you put in, up to 6% of pay. On a $50,000 salary, contributing 6% ($3,000) earns a $1,500 match. Contribute less and you leave part of that behind. Check the <strong>vesting</strong> schedule, which sets when the employer's money becomes fully yours.</p>
      <h2>Early withdrawals</h2>
      <p>Taking money out before age 59½ often means a 10% additional tax on top of any income tax, though there are exceptions. Contribution limits change yearly, so check irs.gov.</p>`,
    quiz: [
      { q: "Your employer matches 50% up to 6% of pay. You earn $40,000 and contribute 6%. What is the match?", options: ["$1,200", "$2,400", "$600", "$20,000"], why: "6% of $40,000 is $2,400, and half of that is $1,200." },
      { q: "How are qualified withdrawals from a Roth account taxed?", options: ["They are tax-free", "As ordinary income", "At a flat 10%", "At double the usual rate"], why: "Roth contributions are taxed up front, so qualified withdrawals aren't taxed again." },
      { q: "What does vesting decide?", options: ["When employer contributions become fully yours", "Which funds you can buy", "Your tax bracket", "The age you must retire"], why: "Your own contributions are always yours. Employer money may vest over time." },
      { q: "Who opens an IRA?", options: ["You do, on your own", "Your employer", "The IRS", "Your state government"], why: "IRA stands for individual retirement arrangement, and it isn't tied to a job." },
      { q: "You expect a much higher tax rate in retirement than today. Which type tends to suit you?", options: ["Roth", "Traditional", "Neither can be used", "They always end up equal"], why: "With Roth you pay tax now, at today's lower rate." },
    ],
  },
  ...MORE_LESSONS,
];

export const findLesson = (id) => LESSONS.find((lesson) => lesson.id === id);
