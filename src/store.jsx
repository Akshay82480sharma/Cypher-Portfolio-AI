import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { checkGoal } from './lib/goals.js';
import { MIXES, mix, runChecks, totals } from './lib/portfolio.js';
import { fetchPrices } from './lib/prices.js';
import { SAMPLE_CASH, SAMPLE_HOLDINGS, sampleGoals } from './lib/sample.js';
import { read, write } from './lib/storage.js';

const Store = createContext(null);
export const useStore = () => useContext(Store);

const sample = () => ({ holdings: SAMPLE_HOLDINGS, cash: SAMPLE_CASH, goals: sampleGoals(), plan: 'balanced', trades: [], isSample: true });

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => read() ?? sample());
  const [checking, setChecking] = useState(true);
  const latest = useRef(data);
  latest.current = data;

  useEffect(() => write(data), [data]);
  const change = useCallback((next) => setData((old) => ({ ...old, ...(typeof next === 'function' ? next(old) : next) })), []);

  const refresh = useCallback(async (all = false) => {
    // Free sources limit how often they can be asked, so a price under 50 seconds old is kept
    const due = latest.current.holdings.filter((h) => all || h.stale || !h.priceAt || Date.now() - new Date(h.priceAt) > 50000);
    if (!due.length) return setChecking(false);
    setChecking(true);
    const quotes = await fetchPrices(due);
    const asked = new Set(due.map((h) => h.id));
    setData((old) => ({ ...old, holdings: old.holdings.map((h) => (quotes[h.id] ? { ...h, ...quotes[h.id], stale: false } : asked.has(h.id) ? { ...h, stale: true } : h)) }));
    setChecking(false);
  }, []);

  const ids = data.holdings.map((h) => h.id).join();
  useEffect(() => {
    refresh();
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 60000);
    return () => clearInterval(timer);
  }, [ids, refresh]);

  const value = useMemo(() => {
    const target = MIXES[data.plan].target;
    const goals = data.goals.map((g) => checkGoal(g));
    return {
      ...data, change, refresh, checking, goals,
      totals: totals(data.holdings, data.cash),
      mix: mix(data.holdings, data.cash, target),
      checks: runChecks(data.holdings, data.cash, target, goals),
      live: data.holdings.filter((h) => h.priceAt && !h.stale).length,
      startEmpty: () => setData({ holdings: [], cash: 0, goals: [], plan: 'balanced', trades: [], isSample: false }),
      loadSample: () => setData(sample()),
    };
  }, [data, change, refresh, checking]);

  return <Store value={value}>{children}</Store>;
}
