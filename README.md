# OmniFinance – Financial Literacy Web Application

🚀 **Live Demo:** [Explore OmniFinance](https://omnifinance-7e5b6.web.app/)

A financial literacy web application featuring 10 interactive lessons, 50 quiz questions, five financial calculators, a glossary, financial regulator news, learning progress tracking, and a stock-price forecasting demo.

**Tech Stack:** HTML, CSS, Bootstrap 5, JavaScript, Firebase, Node.js, Python, Prophet.



## Run it

You need [Node.js](https://nodejs.org) 18 or later. There is nothing to install.

```
node server.mjs
```

Open http://localhost:5173. Opening the HTML files directly won't work, because
browsers block JavaScript modules on `file://` pages.

## Run the tests

```
node --test tests/omnifinance.test.js
```

These check the money maths, quiz content and progress tracking.

## Turn on accounts (Firebase)

Without this step the site still works, and progress is saved in the browser.

1. Create a project at https://console.firebase.google.com and add a **web app**.
2. Under Authentication, enable the **Email/Password** sign-in method.
3. Create a **Firestore** database.
4. Paste the contents of `firestore.rules` into Firestore's Rules tab and publish.
   Without these rules, people's progress may be exposed or fail to save.
5. Copy the web app config into `public/js/firebase-config.js`, replacing `null`.

To host it: `npx firebase-tools login`, then `npx firebase-tools deploy --project YOUR_PROJECT_ID`.

## Create real forecasts (Prophet)

The site ships with **simulated** prices for made-up companies, and says so on the
page. To replace them, install Python 3.10 to 3.12 and run:

```
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r forecasting/requirements.txt
python forecasting/forecast.py
```

Choose other stocks with `--tickers AAPL VOO`, or see `--help`. Prices come from
Yahoo Finance through the unofficial `yfinance` library, so check Yahoo's terms
before publishing them.

`node scripts/make-sample-forecast.mjs` puts the simulated data back.

## Refresh the news

```
node scripts/fetch-news.mjs
```

This reads RSS feeds from the Federal Reserve, SEC, FTC and CFPB. News only changes
when you run it, so schedule it if you host the site.

## Where things are

| Path | What it does |
|---|---|
| `public/*.html` | One file per page |
| `public/js/content.js`, `content-more.js` | All lesson text and quiz questions |
| `public/js/finance.js` | The maths behind the calculators |
| `public/js/progress.js` | Dashboard totals and the next-step suggestion |
| `public/js/store.js` | Saves progress to the browser or Firestore |
| `public/js/chart.js` | The line chart used by the calculator and forecasts |
| `public/css/site.css` | Colours and styling on top of Bootstrap |
| `forecasting/forecast.py` | Prophet forecasts, with a backtest against a naive guess |
| `scripts/` | News fetcher and simulated forecast data |
