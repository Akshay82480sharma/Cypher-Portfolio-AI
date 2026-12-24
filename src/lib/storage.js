const KEY = 'nexus-ai-portfolio';
const VERSION = 3;

/** Everything stays in this browser. Version 2 data (the earlier design) is carried over, apart from its made-up alerts. */
export function read(store = globalThis.localStorage) {
  try {
    const saved = JSON.parse(store.getItem(KEY));
    if (saved?._version === VERSION) return saved.data;
    if (saved?._version === 2) return fromVersion2(saved);
  } catch {
    // Unreadable data: start with the example again
  }
  return null;
}

export function write(data, store = globalThis.localStorage) {
  try {
    store.setItem(KEY, JSON.stringify({ _version: VERSION, data }));
  } catch {
    // Private windows can refuse storage; the app still works until it is closed
  }
}

export function fromVersion2(old) {
  return {
    holdings: (old.holdings ?? []).map((h) => ({
      id: h.id, symbol: h.symbol === 'NIFTY-ETF' ? 'NIFTYBEES.NS' : h.symbol === 'GOLDBEES' ? 'GOLDBEES.NS' : h.symbol,
      name: h.name, type: h.type, sector: h.sector, quantity: h.quantity, avgPrice: h.avgPrice, currentPrice: h.currentPrice,
      previousClose: null, priceAt: null, priceFrom: null,
    })),
    cash: old.cashBalance ?? 0,
    goals: (old.goals ?? []).map((g) => ({ id: g.id, name: g.name, target: g.targetAmount, saved: g.currentAmount, monthly: g.monthlyContribution, by: g.targetDate, growth: g.expectedReturn })),
    plan: { conservative: 'careful', aggressive: 'growth' }[old.settings?.riskProfile] ?? 'balanced',
    trades: (old.tradeHistory ?? []).map((t) => ({ id: t.id, symbol: t.symbol, side: t.side, quantity: t.quantity, price: t.price, at: t.time })),
    isSample: false,
  };
}
