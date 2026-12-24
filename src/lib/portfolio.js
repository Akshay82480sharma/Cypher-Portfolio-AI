/** Every number the screens show comes from here. No randomness, and no figure without a formula. */

export const TYPES = { stock: 'Stocks', mutualfund: 'Mutual funds', etf: 'ETFs', crypto: 'Crypto', forex: 'Foreign currency', cash: 'Cash' };

/** Common starting points for a mix, in percent. A rule of thumb, not advice. */
export const MIXES = {
  careful: { name: 'Careful', target: { stock: 35, mutualfund: 30, etf: 20, crypto: 0, forex: 0, cash: 15 } },
  balanced: { name: 'Balanced', target: { stock: 45, mutualfund: 25, etf: 15, crypto: 5, forex: 0, cash: 10 } },
  growth: { name: 'Growth', target: { stock: 55, mutualfund: 20, etf: 10, crypto: 10, forex: 0, cash: 5 } },
};

export const LIMITS = { holding: 25, sector: 35, crypto: 15, drift: 10, holdings: 5, types: 3 };

export const worth = (h) => h.currentPrice * h.quantity;
export const spent = (h) => h.avgPrice * h.quantity;
export const gainPercent = (h) => (h.avgPrice > 0 ? (h.currentPrice / h.avgPrice - 1) * 100 : 0);
const sum = (list, f) => list.reduce((total, item) => total + f(item), 0);

export function totals(holdings, cash = 0) {
  const invested = sum(holdings, worth);
  const paid = sum(holdings, spent);
  // Some sources give no earlier price, so today's change counts only the ones that do
  const dated = holdings.filter((h) => h.previousClose > 0);
  const before = sum(dated, (h) => h.previousClose * h.quantity);
  const today = sum(dated, worth) - before;
  return {
    total: invested + cash, invested, paid, cash,
    gain: invested - paid,
    gainPercent: paid > 0 ? (invested / paid - 1) * 100 : 0,
    today: dated.length ? today : null,
    todayPercent: before > 0 ? (today / before) * 100 : 0,
    todayCount: dated.length,
  };
}

function shares(holdings, key, whole) {
  const map = new Map();
  for (const h of holdings) map.set(h[key], (map.get(h[key]) ?? 0) + worth(h));
  return [...map].map(([name, value]) => ({ name, value, percent: whole > 0 ? (value / whole) * 100 : 0 })).sort((a, b) => b.value - a.value);
}

/** Share of each kind of investment next to the chosen target. Cash counts, so the shares always add up to 100. */
export function mix(holdings, cash, target) {
  const whole = sum(holdings, worth) + cash;
  const actual = Object.fromEntries(shares(holdings, 'type', whole).map((s) => [s.name, s.value]));
  actual.cash = cash;
  return Object.keys(TYPES)
    .map((type) => {
      const value = actual[type] ?? 0;
      const percent = whole > 0 ? (value / whole) * 100 : 0;
      return { type, name: TYPES[type], value, percent, target: target[type] ?? 0, move: whole * ((target[type] ?? 0) / 100) - value };
    })
    .filter((row) => row.value > 0 || row.target > 0);
}

/** Yes-or-no checks against fixed limits. `where` is the page that helps. */
export function runChecks(holdings, cash, target, goalResults) {
  const whole = sum(holdings, worth) + cash;
  const percentOf = (n) => (whole > 0 ? (n / whole) * 100 : 0);
  const top = [...holdings].sort((a, b) => worth(b) - worth(a))[0];
  const sector = shares(holdings.filter((h) => h.type === 'stock'), 'sector', whole)[0];
  const crypto = percentOf(sum(holdings.filter((h) => h.type === 'crypto'), worth));
  const types = new Set(holdings.map((h) => h.type)).size;
  const spread = holdings.some((h) => h.type === 'mutualfund' || h.type === 'etf');
  const rows = mix(holdings, cash, target);
  const furthest = [...rows].sort((a, b) => Math.abs(b.percent - b.target) - Math.abs(a.percent - a.target))[0];
  const gap = furthest ? furthest.percent - furthest.target : 0;
  const late = goalResults.filter((g) => !g.onPace);
  const p = (n) => `${n.toFixed(0)}%`;

  return [
    { id: 'holding', ok: !top || percentOf(worth(top)) <= LIMITS.holding, title: 'No single holding is too big', limit: `Limit ${LIMITS.holding}% for one holding`, now: top ? `${top.name} is ${p(percentOf(worth(top)))} of everything` : 'Nothing added yet', why: 'One bad year for one holding should not decide your result.' },
    { id: 'sector', ok: !sector || sector.percent <= LIMITS.sector, title: 'No industry is too big', limit: `Limit ${LIMITS.sector}% of everything`, now: sector ? `${sector.name} is the biggest, at ${p(sector.percent)}` : 'No single stocks yet', why: 'Companies in one industry tend to fall together.' },
    { id: 'crypto', ok: crypto <= LIMITS.crypto, title: 'Crypto stays small', limit: `Limit ${LIMITS.crypto}% of everything`, now: `Crypto is ${p(crypto)}`, why: 'Crypto prices can halve within months.' },
    { id: 'count', ok: holdings.length >= LIMITS.holdings, title: 'Enough different holdings', limit: `At least ${LIMITS.holdings}`, now: `You have ${holdings.length}`, why: 'More holdings means less riding on each one.' },
    { id: 'types', ok: types >= LIMITS.types, title: 'More than one kind of investment', limit: `At least ${LIMITS.types} kinds`, now: `You have ${types}`, why: 'Different kinds rarely fall at the same time.' },
    { id: 'spread', ok: spread, title: 'Some money in a fund or ETF', limit: 'At least one', now: spread ? 'You have one' : 'You have none', why: 'A fund spreads money over many companies at low cost.' },
    { id: 'mix', ok: Math.abs(gap) <= LIMITS.drift, title: 'Close to the mix you chose', limit: `Limit ${LIMITS.drift} points from the mix you chose`, now: furthest ? `${furthest.name} is ${Math.abs(gap).toFixed(0)} points ${gap > 0 ? 'over' : 'under'}` : 'Nothing added yet', why: 'Prices move, so a mix drifts unless you correct it.' },
    { id: 'goals', ok: late.length === 0, title: 'Every goal is on pace', limit: 'All of them should be on pace', now: goalResults.length === 0 ? 'No goals yet' : late.length ? `${late.map((g) => g.name).join(' and ')} ${late.length > 1 ? 'are' : 'is'} behind` : `All ${goalResults.length} are on pace`, why: 'Small monthly changes early are easier than big ones later.', where: 'goals' },
  ];
}

/** Buys raise the average price; sells leave it alone. Returns null if the trade is not possible. */
export function trade(holdings, cash, id, side, quantity, price) {
  const h = holdings.find((x) => x.id === id);
  const amount = quantity * price;
  if (!h || !(quantity > 0) || !(price > 0)) return null;
  if (side === 'buy') {
    if (amount > cash + 0.005) return null;
    const total = h.quantity + quantity;
    return { cash: cash - amount, holdings: holdings.map((x) => (x.id === id ? { ...x, quantity: total, avgPrice: (spent(h) + amount) / total } : x)) };
  }
  if (quantity > h.quantity + 1e-9) return null;
  const left = h.quantity - quantity;
  return { cash: cash + amount, holdings: left < 1e-9 ? holdings.filter((x) => x.id !== id) : holdings.map((x) => (x.id === id ? { ...x, quantity: left } : x)) };
}

export function toCsv(holdings) {
  const cell = (v) => {
    let text = String(v);
    if (/^[=+\-@]/.test(text) && Number.isNaN(Number(text))) text = `'${text}`; // Spreadsheets would run it as a formula
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  const rows = holdings.map((h) => [h.symbol, h.name, TYPES[h.type], h.quantity, h.avgPrice.toFixed(2), h.currentPrice.toFixed(2), worth(h).toFixed(2), (worth(h) - spent(h)).toFixed(2), gainPercent(h).toFixed(2), h.priceAt ?? 'not live']);
  return [['Symbol', 'Name', 'Kind', 'Quantity', 'Average price', 'Price now', 'Value', 'Gain', 'Gain %', 'Price time'], ...rows].map((r) => r.map(cell).join(',')).join('\n');
}
