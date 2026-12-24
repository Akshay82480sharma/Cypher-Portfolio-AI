import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { HoldingDialog } from '../components/HoldingDialog.jsx';
import { Dialog, Field, MoneyField } from '../components/ui.jsx';
import { change, changePercent, price, quantity, rupees, ticker } from '../lib/format.js';
import { gainPercent, spent, toCsv, TYPES, worth } from '../lib/portfolio.js';
import { CATALOGUE } from '../lib/sample.js';
import { useStore } from '../store.jsx';

const SORTS = { worth: ['Biggest first', (a, b) => worth(b) - worth(a)], best: ['Best first', (a, b) => gainPercent(b) - gainPercent(a)], worst: ['Worst first', (a, b) => gainPercent(a) - gainPercent(b)], name: ['By name', (a, b) => a.name.localeCompare(b.name)] };

export function Holdings() {
  const { holdings, cash } = useStore();
  const [kind, setKind] = useState('all');
  const [sort, setSort] = useState('worth');
  const [open, setOpen] = useState(null);
  const [form, setForm] = useState(null);
  const kinds = Object.keys(TYPES).filter((t) => holdings.some((h) => h.type === t));
  const shown = holdings.filter((h) => kind === 'all' || !kinds.includes(kind) || h.type === kind).sort(SORTS[sort][1]);

  const download = () => {
    const url = URL.createObjectURL(new Blob([`\ufeff${toCsv(holdings)}`], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: `cypher-holdings-${new Date().toISOString().slice(0, 10)}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <div className="head">
        <h1>Your holdings</h1>
        <div className="actions" style={{ margin: 0 }}>
          <button type="button" className="btn" onClick={() => setForm('cash')}>Cash {rupees(cash)}</button>
          <button type="button" className="btn" onClick={download} disabled={!holdings.length}><Download size={18} aria-hidden="true" />CSV</button>
          <button type="button" id="add" className="btn main" onClick={() => setForm('add')}><Plus size={18} aria-hidden="true" />Add</button>
        </div>
      </div>
      {holdings.length > 0 && (
        <>
          <div className="tools">
            <div className="pills" role="group" aria-label="Kind">
              {[['all', 'All'], ...kinds.map((k) => [k, TYPES[k]])].map(([id, name]) => <button key={id} type="button" className="pill" aria-pressed={kind === id} onClick={() => setKind(id)}>{name}</button>)}
            </div>
            <div className="field"><select aria-label="Order" value={sort} onChange={(e) => setSort(e.target.value)}>{Object.entries(SORTS).map(([id, [name]]) => <option key={id} value={id}>{name}</option>)}</select></div>
          </div>
          <div className="panel tablebox">
            <table>
              <thead><tr><th scope="col">Name</th><th scope="col">You own</th><th scope="col">Bought at</th><th scope="col">Price now</th><th scope="col">Worth</th><th scope="col">Gain or loss</th></tr></thead>
              <tbody>
                {shown.map((h) => (
                  <tr key={h.id} data-holding={h.symbol} onClick={() => setOpen(h.id)}>
                    <td><button type="button" className="open">{h.name}</button><small>{ticker(h.symbol)}{h.priceAt && !h.stale ? '' : ', price not live'}</small></td>
                    <td className="extra">{quantity(h.quantity)}</td>
                    <td className="extra">{price(h.avgPrice)}</td>
                    <td className="extra">{price(h.currentPrice)}</td>
                    <td><b>{rupees(worth(h))}</b></td>
                    <td className={worth(h) >= spent(h) ? 'up' : 'down'}>{changePercent(gainPercent(h))}<small className="extra-line">{change(worth(h) - spent(h))}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {!holdings.length && <div className="panel soft">No holdings yet. Press Add to put in the first one.</div>}
      {open && <HoldingDialog id={open} onClose={() => setOpen(null)} />}
      {form === 'add' && <AddHolding onClose={() => setForm(null)} />}
      {form === 'cash' && <EditCash onClose={() => setForm(null)} />}
    </>
  );
}

function AddHolding({ onClose }) {
  const { holdings, change: update } = useStore();
  const free = CATALOGUE.filter((c) => !holdings.some((h) => h.symbol === c.symbol));
  const [symbol, setSymbol] = useState(free[0]?.symbol ?? '');
  const [count, setCount] = useState('');
  const [paid, setPaid] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const item = CATALOGUE.find((c) => c.symbol === symbol);
    if (!item || !(Number(count) > 0) || !(Number(paid) > 0)) return;
    update((old) => ({ holdings: [...old.holdings, { ...item, id: symbol, quantity: Number(count), avgPrice: Number(paid), currentPrice: Number(paid), previousClose: null, priceAt: null, priceFrom: null }] }));
    onClose();
  };
  return (
    <Dialog title="Add a holding" onClose={onClose}>
      {free.length === 0 ? <p>You already have everything on the list.</p> : (
        <form className="form" onSubmit={submit}>
          <Field className="wide" label="What do you own?" value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            {Object.keys(TYPES).map((t) => {
              const items = free.filter((c) => c.type === t);
              return items.length > 0 && <optgroup key={t} label={TYPES[t]}>{items.map((c) => <option key={c.symbol} value={c.symbol}>{c.name}</option>)}</optgroup>;
            })}
          </Field>
          <MoneyField label="How many" value={count} onChange={(e) => setCount(e.target.value)} />
          <MoneyField label="Paid for each (₹)" value={paid} onChange={(e) => setPaid(e.target.value)} />
          <p className="wide soft small">Your cash stays as it is. The price now is looked up for you.</p>
          <button type="submit" className="btn main wide">Add it</button>
        </form>
      )}
    </Dialog>
  );
}

function EditCash({ onClose }) {
  const { cash, change: update } = useStore();
  const [value, setValue] = useState(String(Math.round(cash)));
  return (
    <Dialog title="Your cash" onClose={onClose}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); update({ cash: Math.max(0, Number(value) || 0) }); onClose(); }}>
        <MoneyField className="wide" label="Cash you have to invest (₹)" value={value} onChange={(e) => setValue(e.target.value)} />
        <button type="submit" className="btn main wide">Save</button>
      </form>
    </Dialog>
  );
}
