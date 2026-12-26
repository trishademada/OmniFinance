"""Forecast stock prices with Prophet and write public/data/forecasts.json for the site.

Usage:
    python forecasting/forecast.py
    python forecasting/forecast.py --tickers AAPL MSFT VOO --horizon 90 --years 3

Each ticker is also backtested: the last `horizon` days are hidden, forecast,
and compared with the naive guess "the price stays where it was". The site shows
both errors so readers can judge whether the model adds anything.
"""

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import yfinance as yf
from prophet import Prophet

OUTPUT = Path(__file__).resolve().parent.parent / "public" / "data" / "forecasts.json"
INTERVAL = 0.80
NAMES = {
    "AAPL": "Apple",
    "MSFT": "Microsoft",
    "JPM": "JPMorgan Chase",
    "VOO": "Vanguard S&P 500 ETF",
}


def load_prices(ticker: str, years: int) -> pd.DataFrame:
    """Return daily closes, adjusted for splits and dividends, as ds / y."""
    raw = yf.Ticker(ticker).history(period=f"{years}y", auto_adjust=True)
    if raw.empty:
        raise ValueError("no price data returned")
    return pd.DataFrame(
        {
            "ds": pd.to_datetime(raw.index).tz_localize(None).normalize(),
            "y": raw["Close"].to_numpy(),
        }
    ).dropna()


def fit_predict(train: pd.DataFrame, dates: pd.Series) -> pd.DataFrame:
    """Fit on log prices (so forecasts stay positive) and predict `dates`."""
    model = Prophet(
        interval_width=INTERVAL,
        daily_seasonality=False,
        weekly_seasonality=False,  # markets are closed at weekends
        yearly_seasonality=True,
    )
    model.fit(train.assign(y=np.log(train["y"])))
    predicted = model.predict(pd.DataFrame({"ds": dates}))
    columns = ["yhat", "yhat_lower", "yhat_upper"]
    predicted[columns] = np.exp(predicted[columns])
    return predicted[["ds", *columns]]


def backtest(prices: pd.DataFrame, horizon: int) -> dict:
    cutoff = prices["ds"].max() - pd.Timedelta(days=horizon)
    train = prices[prices["ds"] <= cutoff]
    test = prices[prices["ds"] > cutoff]
    predicted = fit_predict(train, test["ds"].reset_index(drop=True))

    actual = test["y"].to_numpy()
    naive = train["y"].iloc[-1]
    inside = (actual >= predicted["yhat_lower"]) & (actual <= predicted["yhat_upper"])
    return {
        "mape": round(float(np.mean(np.abs(predicted["yhat"] - actual) / actual)) * 100, 1),
        "naiveMape": round(float(np.mean(np.abs(naive - actual) / actual)) * 100, 1),
        "coverage": round(float(np.mean(inside)) * 100),
    }


def forecast_ticker(ticker: str, years: int, horizon: int) -> dict:
    prices = load_prices(ticker, years)
    last = prices["ds"].max()
    # Business days only; exchange holidays are not removed.
    future = pd.Series(
        pd.bdate_range(last + pd.Timedelta(days=1), last + pd.Timedelta(days=horizon))
    )
    predicted = fit_predict(prices, future)
    return {
        "symbol": ticker,
        "name": NAMES.get(ticker, ticker),
        "history": [
            {"ds": row.ds.strftime("%Y-%m-%d"), "y": round(float(row.y), 2)}
            for row in prices.itertuples()
        ],
        "forecast": [
            {
                "ds": row.ds.strftime("%Y-%m-%d"),
                "yhat": round(float(row.yhat), 2),
                "lower": round(float(row.yhat_lower), 2),
                "upper": round(float(row.yhat_upper), 2),
            }
            for row in predicted.itertuples()
        ],
        "metrics": backtest(prices, horizon),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--tickers", nargs="+", default=list(NAMES))
    parser.add_argument("--horizon", type=int, default=90, help="calendar days ahead")
    parser.add_argument("--years", type=int, default=3, help="years of history to fit")
    args = parser.parse_args()

    results = []
    for ticker in (t.upper() for t in args.tickers):
        try:
            results.append(forecast_ticker(ticker, args.years, args.horizon))
            print(f"{ticker}: ok {results[-1]['metrics']}")
        except Exception as error:  # one bad ticker should not lose the rest
            print(f"{ticker}: skipped ({error})")

    if not results:
        raise SystemExit("No forecasts produced; existing file left unchanged.")

    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(
        json.dumps(
            {
                "source": "prophet",
                "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                "horizonDays": args.horizon,
                "intervalPercent": round(INTERVAL * 100),
                "tickers": results,
            }
        ),
        encoding="utf-8",
    )
    print(f"Wrote {OUTPUT}")


if __name__ == "__main__":
    main()
