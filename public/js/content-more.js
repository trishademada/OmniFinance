// Lessons 7 to 10. Same format as content.js: the first option is the answer.
export const MORE_LESSONS = [
  {
    id: "inflation",
    title: "Inflation and what your money can buy",
    topic: "Economy",
    minutes: 3,
    summary: "Why prices rise, how to work out a real return, and how interest rates fit in.",
    body: `
      <p>Inflation is a general rise in prices. When prices rise 3% in a year, $100 buys about what $97 did before.</p>
      <h2>Real and nominal returns</h2>
      <p>A <strong>nominal</strong> return is the number on your statement. A <strong>real</strong> return is what's left after inflation. Subtracting gives a good estimate: 5% interest with 3% inflation is a real return of roughly 2%.</p>
      <p>If your savings earn 1% while prices rise 3%, your balance goes up but it buys less.</p>
      <h2>How it's measured</h2>
      <p>In the US, the <strong>Consumer Price Index</strong> (CPI) tracks the price of a basket of goods and services. Your own inflation can differ if you spend more on things that are rising quickly, such as rent.</p>
      <h2>Where interest rates come in</h2>
      <p>The Federal Reserve aims for 2% inflation over the long run. It tends to raise its policy rate when inflation is high, which makes borrowing dearer and slows spending. Savings rates often rise too.</p>`,
    quiz: [
      { q: "Your savings earn 4% and inflation is 3%. What is your approximate real return?", options: ["1%", "7%", "4%", "-1%"], why: "4% minus 3% is about 1%." },
      { q: "What does the CPI measure?", options: ["Price changes in a basket of goods and services", "Share price changes", "Average wages", "The national debt"], why: "The Consumer Price Index follows what consumers pay." },
      { q: "Your account pays 1% while inflation is 4%. What happens to its buying power?", options: ["It falls", "It rises", "It stays the same", "It doubles"], why: "Prices are rising faster than your balance." },
      { q: "What does the Federal Reserve usually do when inflation is too high?", options: ["Raise its policy interest rate", "Cut its policy interest rate", "Set prices in shops", "Raise income tax"], why: "Higher rates cool borrowing and spending. Congress sets taxes, not the Fed." },
      { q: "What is a nominal return?", options: ["The return before allowing for inflation", "The return after inflation", "The return after tax", "A guaranteed return"], why: "Nominal means the stated figure, unadjusted." },
    ],
  },
  {
    id: "insurance",
    title: "How insurance works",
    topic: "Insurance",
    minutes: 4,
    summary: "Premiums, deductibles and limits, and how to decide which risks to cover.",
    body: `
      <p>Insurance swaps a large, uncertain loss for a smaller, known cost. It's most useful for losses you couldn't pay for yourself.</p>
      <h2>Words on every policy</h2>
      <ul>
        <li><strong>Premium:</strong> what you pay to have the policy.</li>
        <li><strong>Deductible:</strong> what you pay toward a claim before the insurer pays.</li>
        <li><strong>Limit:</strong> the most the insurer will pay.</li>
        <li><strong>Exclusion:</strong> something the policy doesn't cover.</li>
      </ul>
      <h2>A worked example</h2>
      <p>Your car needs $3,000 of covered repairs and your deductible is $500. You pay $500 and the insurer pays $2,500.</p>
      <h2>Choosing a deductible</h2>
      <p>A higher deductible usually means a lower premium. It only makes sense if your emergency fund could cover the deductible tomorrow.</p>
      <h2>Which policies matter</h2>
      <p>Health insurance and car liability cover losses that can be very large. Renters insurance covers your belongings, which your landlord's policy doesn't. Term life insurance is mainly for people whose family depends on their income.</p>`,
    quiz: [
      { q: "You have $4,000 of covered damage and a $1,000 deductible. What does the insurer pay?", options: ["$3,000", "$4,000", "$1,000", "$5,000"], why: "You pay the first $1,000 and the insurer pays the rest, up to the limit." },
      { q: "What usually happens to the premium when you choose a higher deductible?", options: ["It goes down", "It goes up", "It stays the same", "It is refunded"], why: "You're taking on more of the risk, so the policy costs less." },
      { q: "Whose belongings does a landlord's policy usually leave out?", options: ["The tenant's", "The landlord's", "The building's", "Nobody's"], why: "Tenants need renters insurance to cover their own things." },
      { q: "Which risk is most worth insuring?", options: ["A loss you couldn't afford to cover", "A cracked phone screen you could easily replace", "A certain yearly cost", "A small, frequent expense"], why: "Insurance earns its cost on large, unlikely losses." },
      { q: "What is an exclusion?", options: ["Something the policy doesn't cover", "A discount for safe customers", "The most the insurer pays", "The monthly cost"], why: "Read exclusions before buying, because they define the gaps." },
    ],
  },
  {
    id: "loans-mortgages",
    title: "Loans, mortgages and renting versus buying",
    topic: "Borrowing",
    minutes: 5,
    summary: "How repayment works, what longer terms cost, and what to compare before buying a home.",
    body: `
      <p>Most car loans, personal loans and mortgages are <strong>amortized</strong>: you pay the same amount monthly, split between interest and principal. Early payments are mostly interest on a long loan. The split shifts toward principal as the balance falls.</p>
      <h2>Longer terms cost more</h2>
      <p>Borrow $20,000 at 7%. Over three years you pay about $618 a month and $2,232 in interest. Over six years it's about $341 a month, but $4,551 in interest. The smaller payment is the dearer loan.</p>
      <h2>APR or interest rate</h2>
      <p>The interest rate is the cost of borrowing the money. <strong>APR</strong> also includes certain fees, so it's the better number for comparing similar loans.</p>
      <h2>Fixed or adjustable</h2>
      <p>A fixed rate stays the same for the whole loan. An adjustable rate can change after an initial period, and your payment changes with it.</p>
      <h2>Rent or buy</h2>
      <p>Compare rent with the full cost of owning: mortgage interest, property tax, insurance, maintenance, and the fees to buy and sell. Those one-time fees mean buying often works out worse if you'll move within a few years.</p>
      <p>Test your own numbers in the <a href="calculators.html#loan">loan calculator</a>.</p>`,
    quiz: [
      { q: "You stretch the same loan, at the same rate, over more years. What happens?", options: ["Lower payments, more total interest", "Lower payments, less total interest", "Higher payments, more total interest", "Nothing changes"], why: "You owe the balance for longer, so interest builds for longer." },
      { q: "Which figure is best for comparing similar loans from different lenders?", options: ["APR", "The monthly payment alone", "The loan's name", "The lender's size"], why: "APR includes certain fees as well as interest." },
      { q: "In the early years of a 30-year mortgage, where does more of each payment usually go?", options: ["Interest", "Principal", "The deposit", "The seller"], why: "Interest is charged on the balance, which is largest at the start." },
      { q: "What can change on an adjustable-rate mortgage?", options: ["The rate and the monthly payment", "The purchase price", "The amount first borrowed", "Your credit history"], why: "After the initial period, the rate can move and the payment follows." },
      { q: "Why can buying be a poor choice if you'll move in two years?", options: ["Buying and selling fees have little time to pay off", "You can't sell within five years", "Mortgages can't be repaid early", "Renting is always cheaper"], why: "Large one-time costs are spread over only a short stay." },
    ],
  },
  {
    id: "scams",
    title: "Spotting financial scams",
    topic: "Safety",
    minutes: 4,
    summary: "The signs most scams share, common types, and what to do if you've already paid.",
    body: `
      <p>Scams change their story often, but the pressure underneath stays much the same.</p>
      <h2>Four warning signs</h2>
      <ul>
        <li>They <strong>pretend</strong> to be someone you trust, such as your bank or a government office.</li>
        <li>They describe a <strong>problem or a prize</strong>.</li>
        <li>They <strong>rush</strong> you, or tell you to keep it secret.</li>
        <li>They want payment by <strong>gift card, wire transfer, payment app or cryptocurrency</strong>, which is hard to reverse.</li>
      </ul>
      <h2>Investment fraud</h2>
      <p>Guaranteed high returns with no risk don't exist. You can look up US brokers and advisers for free at <a href="https://www.investor.gov" rel="noopener">investor.gov</a>.</p>
      <h2>Check it yourself</h2>
      <p>Don't use the link or number in the message. Find the official one on your card or statement and call that. Never share a one-time passcode: your bank won't call and ask you to read one out.</p>
      <h2>If you've already paid</h2>
      <p>Contact your bank or card company straight away and ask them to reverse it. Change any password you shared, then report it at <a href="https://reportfraud.ftc.gov" rel="noopener">reportfraud.ftc.gov</a>. If your identity was stolen, start at identitytheft.gov.</p>`,
    quiz: [
      { q: "A caller says they're from your bank and asks for a one-time passcode. What should you do?", options: ["Hang up and call the number on your card", "Read them the code quickly", "Ask them to text a link", "Give them half the code"], why: "The code could let them into your account. Contact the bank through a number you trust." },
      { q: "Which payment request is a strong sign of a scam?", options: ["Paying a tax bill with gift cards", "Paying a shop by credit card", "Paying rent by bank transfer to your known landlord", "Paying a bill on the company's own site"], why: "No government office takes gift cards as payment." },
      { q: "An investment promises 20% a year, guaranteed, with no risk. What is the best conclusion?", options: ["It is very likely fraud", "It must be insured", "It's a normal index fund", "It's safe if a friend joined"], why: "High returns always come with risk. Friends can be victims too." },
      { q: "You realise you've paid a scammer. What should come first?", options: ["Contact your bank or card company", "Wait to see if goods arrive", "Pay a recovery service", "Delete the messages"], why: "Speed matters for reversing a payment. Keep the messages as evidence, and note that paid 'recovery' offers are often a second scam." },
      { q: "Why do scammers rush you?", options: ["So you act before you can check", "Because banks close early", "Because the law requires it", "To save you money"], why: "Pausing to check, or telling someone else, breaks most scams." },
    ],
  },
];
