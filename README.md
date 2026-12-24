# Cypher

Keep track of shares, funds, crypto, foreign currency and savings goals in one place. Everything stays in your browser: there is no account and no server.

![The overview page](./public/dashboard.png)

## What it does

- **Overview**: what everything is worth, the gain or loss since you bought, and the few things that need a look.
- **Holdings**: add, remove and sort holdings, record what you bought or sold, and download a CSV. Nothing is sent to a broker.
- **Checks**: eight yes-or-no checks, each with its limit shown, and your mix next to a careful, balanced or growth target.
- **Goals**: whether each goal is on pace, what it would take each month, and a chart with growth 3 points lower and higher.
- **Ask**: a few common questions, answered from your own numbers by fixed rules. It does not use an AI model.

The app opens with an example portfolio. Its purchases are made up, and the page says so.

The checks are common rules of thumb, not financial advice.

## Prices

Fetched once a minute from free public sources. If one does not answer, the last price stays and the page counts it as not live.

| Kind | Source |
| --- | --- |
| Indian shares and ETFs | Yahoo Finance, through the development server |
| Crypto | CoinGecko |
| Mutual funds | MFAPI, one price a day |
| Foreign currency | ExchangeRate-API, one rate a day |

Yahoo does not answer browsers directly, so live share prices need `npm run dev`. A built copy needs a small proxy of its own, or an Alpha Vantage key in `.env` (see `.env.example`). A key used this way is visible to anyone who opens the site, so use a free one.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # the sums, checks, goals and answers
npm run build
```

## Where things are

```
src/lib/        sums, checks, goals, prices, answers and saved data
src/pages/      one file for each of the five pages
src/components/ shared parts
src/store.jsx   the current portfolio
tests/          Node's own test runner
```

Built with React, Vite, Recharts and Lucide.
