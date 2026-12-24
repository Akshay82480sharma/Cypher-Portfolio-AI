import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CheckList } from '../components/CheckList.jsx';
import { HoldingDialog } from '../components/HoldingDialog.jsx';
import { Mix, MixKey } from '../components/Mix.jsx';
import { Dialog } from '../components/ui.jsx';
import { change, changePercent, rupees } from '../lib/format.js';
import { gainPercent } from '../lib/portfolio.js';
import { useStore } from '../store.jsx';

const tone = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : '');

export function Overview() {
  const { holdings, totals: t, checks, mix, isSample, startEmpty, loadSample } = useStore();
  const [open, setOpen] = useState(null);
  const [clearing, setClearing] = useState(false);
  const failed = checks.filter((c) => !c.ok);

  if (!holdings.length && !t.cash) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: '56px 20px' }}>
        <h1>Nothing here yet</h1>
        <p className="soft" style={{ margin: '8px 0 20px' }}>Add what you own and Cypher does the sums. It all stays in this browser.</p>
        <div className="actions" style={{ justifyContent: 'center' }}>
          <a className="btn main" style={{ textDecoration: 'none' }} href="#/holdings">Add a holding</a>
          <button type="button" className="btn" onClick={loadSample}>Show me the example</button>
        </div>
      </div>
    );
  }

  return (
    <>
      {isSample && (
        <div className="sample">
          <p>This is an example portfolio. The purchases are made up, the prices are real when marked live.</p>
          <button type="button" className="link" onClick={() => setClearing(true)}>Start with my own <ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      )}
      <section className="worth" aria-labelledby="worth">
        <h1 id="worth" className="soft" style={{ fontSize: '1.05rem', fontWeight: 500 }}>Everything you have</h1>
        <strong id="total">{rupees(t.total)}</strong>
        <ul>
          <li><b className={`num ${tone(t.gain)}`}>{change(t.gain)} ({changePercent(t.gainPercent)})</b> <span className="soft">since you bought</span></li>
          {t.today !== null && <li><b className={`num ${tone(t.today)}`}>{change(t.today)} ({changePercent(t.todayPercent)})</b> <span className="soft">since yesterday</span></li>}
          <li><b className="num">{rupees(t.cash)}</b> <span className="soft">of it is cash</span></li>
        </ul>
      </section>

      <div className="two">
        <div className="stack">
          <section className="panel" aria-labelledby="look">
            <h2 id="look">{failed.length ? `${failed.length} ${failed.length > 1 ? 'things' : 'thing'} to look at` : 'Nothing needs a look'}</h2>
            <CheckList checks={failed} />
            <a className="link" href="#/checks">{checks.length - failed.length} of {checks.length} checks pass. See all <ArrowRight size={18} aria-hidden="true" /></a>
          </section>
          <section className="panel" aria-labelledby="mix">
            <h2 id="mix">Where your money is</h2>
            <Mix rows={mix} />
            <MixKey />
          </section>
        </div>
        {holdings.length > 0 && <Swings holdings={holdings} onOpen={setOpen} />}
      </div>

      {open && <HoldingDialog id={open} onClose={() => setOpen(null)} />}
      {clearing && (
        <Dialog title="Start with your own?" onClose={() => setClearing(false)}>
          <p>The example holdings and goals are removed. You can bring them back from the empty page.</p>
          <div className="actions">
            <button type="button" className="btn main" onClick={() => { setClearing(false); startEmpty(); }}>Start empty</button>
            <button type="button" className="btn" onClick={() => setClearing(false)}>Keep the example</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

/** Gain or loss on each holding since it was bought, on one scale around zero. */
function Swings({ holdings, onOpen }) {
  const rows = holdings.map((h) => ({ h, gain: gainPercent(h) })).sort((a, b) => b.gain - a.gain);
  const high = Math.max(0, ...rows.map((r) => r.gain));
  const low = Math.min(0, ...rows.map((r) => r.gain));
  const span = high - low || 1;
  const zero = (-low / span) * 100;
  return (
    <section className="panel" aria-labelledby="swings">
      <h2 id="swings">Up or down since you bought</h2>
      <ul className="years" style={{ '--zero': `${zero}%` }}>
        {rows.map(({ h, gain }) => (
          <li key={h.id}>
            <button type="button" className="swing-row" onClick={() => onOpen(h.id)}>
              <span className="name">{h.name}</span>
              <span className="swing" aria-hidden="true"><i className={gain < 0 ? 'neg' : ''} style={gain < 0 ? { right: `${100 - zero}%`, width: `${(-gain / span) * 100}%` } : { left: `${zero}%`, width: `${(gain / span) * 100}%` }} /></span>
              <span className={`val num ${tone(gain)}`}>{changePercent(gain)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
