import { lazy, Suspense, useEffect, useState } from 'react';
import { ChartNoAxesColumn, ListChecks, MessageCircle, RefreshCw, Target, Wallet } from 'lucide-react';
import { time } from './lib/format.js';
import { Ask } from './pages/Ask.jsx';
import { Checks } from './pages/Checks.jsx';
import { Holdings } from './pages/Holdings.jsx';
import { Overview } from './pages/Overview.jsx';
import { StoreProvider, useStore } from './store.jsx';
import './index.css';

// The chart library is only needed here
const Goals = lazy(() => import('./pages/Goals.jsx').then((m) => ({ default: m.Goals })));

const PAGES = [
  ['overview', 'Overview', ChartNoAxesColumn, Overview],
  ['holdings', 'Holdings', Wallet, Holdings],
  ['checks', 'Checks', ListChecks, Checks],
  ['goals', 'Goals', Target, Goals],
  ['ask', 'Ask', MessageCircle, Ask],
];
const current = () => PAGES.find(([id]) => id === location.hash.replace(/^#\/?/, '')) ?? PAGES[0];

function Shell() {
  const [page, setPage] = useState(current);
  useEffect(() => {
    const move = () => { setPage(current()); scrollTo(0, 0); };
    addEventListener('hashchange', move);
    return () => removeEventListener('hashchange', move);
  }, []);
  useEffect(() => { document.title = `${page[1]} | Cypher`; }, [page]);
  const Page = page[3];
  const tabs = PAGES.map(([id, name, Icon]) => <a key={id} className="tab" href={`#/${id}`} aria-current={page[0] === id ? 'page' : undefined}><Icon size={20} aria-hidden="true" />{name}</a>);
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>Skip to the main part</a>
      <header className="top">
        <div className="top-in">
          <a className="brand" href="#/overview"><img src="/favicon.svg" alt="" width="30" height="30" />Cypher</a>
          <nav aria-label="Main">{tabs}</nav>
          <PriceStatus />
        </div>
      </header>
      <main id="main" tabIndex={-1}><Suspense fallback={<p className="soft">Loading…</p>}><Page /></Suspense></main>
      <nav className="bottom" aria-label="Main">{tabs}</nav>
    </>
  );
}

function PriceStatus() {
  const { holdings, live, checking, refresh } = useStore();
  if (!holdings.length) return null;
  const at = holdings.map((h) => h.priceAt).filter(Boolean).sort().at(-1);
  return (
    <div className="prices">
      <span className={`dot ${live ? 'on' : ''}`} aria-hidden="true" />
      <span id="live">{live ? `${live} of ${holdings.length} prices live` : checking ? 'Getting prices' : 'Prices not live'}{live > 0 && at && <span className="long">, {time(at)}</span>}</span>
      <button type="button" className="icon" aria-label="Refresh prices" onClick={() => refresh(true)} disabled={checking}><RefreshCw size={18} className={checking ? 'spin' : ''} aria-hidden="true" /></button>
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
