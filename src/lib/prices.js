/**
 * Prices come from free public sources, once a minute. A holding whose source does not answer keeps its last price
 * and says so. Nothing is ever simulated.
 */
const COINS = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', DOGE: 'dogecoin', XRP: 'ripple' };
const FUNDS = { 'PPFAS-MF': 122639 };
const KEY = import.meta.env?.VITE_ALPHA_VANTAGE_API_KEY?.trim();

async function json(url) {
  const reply = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!reply.ok) throw new Error(`${reply.status}`);
  return reply.json();
}

async function coins(list) {
  const data = await json(`https://api.coingecko.com/api/v3/simple/price?ids=${list.map((h) => COINS[h.symbol]).join(',')}&vs_currencies=inr&include_24hr_change=true`);
  return list.map((h) => {
    const now = data[COINS[h.symbol]];
    return now?.inr > 0 && [h.id, { currentPrice: now.inr, previousClose: now.inr / (1 + (now.inr_24h_change ?? 0) / 100), priceFrom: 'CoinGecko' }];
  });
}

async function currency(h) {
  const { rates } = await json(`https://open.er-api.com/v6/latest/${h.symbol.slice(0, 3)}`);
  // This source has today's rate only, so no change since yesterday
  return [rates.INR > 0 && [h.id, { currentPrice: rates.INR, previousClose: null, priceFrom: 'ExchangeRate-API' }]];
}

async function fund(h) {
  const day = (ago) => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10);
  const { data } = await json(`https://api.mfapi.in/mf/${FUNDS[h.symbol]}?startDate=${day(14)}&endDate=${day(0)}`);
  const [now, before] = data.map((d) => Number(d.nav));
  return [now > 0 && [h.id, { currentPrice: now, previousClose: before ?? null, priceFrom: 'MFAPI' }]];
}

async function share(h) {
  try {
    // Yahoo does not allow browsers directly. The development server passes this on; see vite.config.js
    const data = await json(`/api/yahoo/v8/finance/chart/${encodeURIComponent(h.symbol)}?range=1d&interval=1d`);
    const meta = data.chart.result[0].meta;
    return [[h.id, { currentPrice: meta.regularMarketPrice, previousClose: meta.chartPreviousClose ?? null, yearHigh: meta.fiftyTwoWeekHigh, yearLow: meta.fiftyTwoWeekLow, priceFrom: 'Yahoo Finance' }]];
  } catch (error) {
    if (!KEY) throw error;
    const data = await json(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${h.symbol.replace('.NS', '.BSE')}&apikey=${KEY}`);
    const quote = data['Global Quote'];
    return [[h.id, { currentPrice: Number(quote['05. price']), previousClose: Number(quote['08. previous close']) || null, priceFrom: 'Alpha Vantage' }]];
  }
}

export async function fetchPrices(holdings) {
  const crypto = holdings.filter((h) => COINS[h.symbol]);
  const jobs = [
    ...(crypto.length ? [coins(crypto)] : []),
    ...holdings.filter((h) => h.type === 'forex' && h.symbol.endsWith('/INR')).map(currency),
    ...holdings.filter((h) => FUNDS[h.symbol]).map(fund),
    ...holdings.filter((h) => h.symbol.endsWith('.NS')).map(share),
  ];
  const at = new Date().toISOString();
  const found = (await Promise.allSettled(jobs)).flatMap((job) => (job.status === 'fulfilled' ? job.value : [])).filter((entry) => entry && entry[1].currentPrice > 0);
  return Object.fromEntries(found.map(([id, quote]) => [id, { ...quote, priceAt: at }]));
}
