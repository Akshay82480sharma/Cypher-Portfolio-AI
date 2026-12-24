import { useState } from 'react';
import { change, changePercent, price, quantity, rupees, ticker, time } from '../lib/format.js';
import { gainPercent, spent, trade, TYPES, worth } from '../lib/portfolio.js';
import { useStore } from '../store.jsx';
import { Dialog, Facts, MoneyField, Segments } from './ui.jsx';

export function HoldingDialog({ id, onClose }) {
  const { holdings, cash, change: update } = useStore();
  const h = holdings.find((x) => x.id === id);
  const [side, setSide] = useState('buy');
  const [count, setCount] = useState('');
  const [each, setEach] = useState(() => (h ? String(Math.round(h.currentPrice * 100) / 100) : ''));
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [removing, setRemoving] = useState(false);
  if (!h) return null;
  const amount = Number(count) * Number(each);

  const submit = (event) => {
    event.preventDefault();
    setDone('');
    const result = trade(holdings, cash, id, side, Number(count), Number(each));
    if (!result) return setError(side === 'buy' ? `That costs ${rupees(amount)}. You have ${rupees(cash)} in cash.` : `You own ${quantity(h.quantity)}, so you cannot sell more than that.`);
    setError('');
    update((old) => ({ ...result, trades: [{ id: crypto.randomUUID(), symbol: h.symbol, side, quantity: Number(count), price: Number(each), at: new Date().toISOString() }, ...old.trades].slice(0, 100) }));
    setDone(`Recorded: ${side === 'buy' ? 'bought' : 'sold'} ${quantity(Number(count))} for ${rupees(amount)}.`);
    setCount('');
    if (!result.holdings.some((x) => x.id === id)) onClose();
  };

  return (
    <Dialog title={h.name} onClose={onClose}>
      <Facts rows={[
        ['Worth', rupees(worth(h))],
        ['Since you bought', <span key="g" className={worth(h) >= spent(h) ? 'up' : 'down'}>{change(worth(h) - spent(h))} ({changePercent(gainPercent(h))})</span>],
        ['You own', `${quantity(h.quantity)} at ${price(h.avgPrice)}`],
        ['Price now', price(h.currentPrice)],
        ...(h.yearHigh ? [['Past year', `${price(h.yearLow)} to ${price(h.yearHigh)}`]] : []),
        ['Kind', `${TYPES[h.type]}, ${ticker(h.symbol)}`],
        ['Price from', h.priceAt ? `${h.priceFrom}, ${h.stale ? 'last seen ' : ''}${time(h.priceAt)}` : 'Typed in, not live'],
      ]} />

      <form onSubmit={submit} style={{ marginTop: 22 }}>
        <h3 style={{ marginBottom: 4 }}>Record a trade</h3>
        <p className="soft small" style={{ marginBottom: 12 }}>This only updates your records. Nothing is sent to a broker.</p>
        <div className="form">
          <div className="wide"><Segments label="Bought or sold" options={[['buy', 'I bought'], ['sell', 'I sold']]} value={side} onChange={(v) => { setSide(v); setError(''); }} /></div>
          <MoneyField label="How many" value={count} onChange={(e) => setCount(e.target.value)} />
          <MoneyField label="Price each (₹)" value={each} onChange={(e) => setEach(e.target.value)} />
        </div>
        {error && <p role="alert" className="error" style={{ marginTop: 10 }}>{error}</p>}
        <p role="status" className="up" style={{ marginTop: done ? 10 : 0 }}>{done}</p>
        <div className="actions">
          <button type="submit" className="btn main" disabled={!(amount > 0)}>{amount > 0 ? `Record ${rupees(amount)}` : 'Record'}</button>
          {removing
            ? <button type="button" className="btn danger" onClick={() => { update((old) => ({ holdings: old.holdings.filter((x) => x.id !== id) })); onClose(); }}>Yes, remove it</button>
            : <button type="button" className="btn" onClick={() => setRemoving(true)}>Remove holding</button>}
        </div>
      </form>
    </Dialog>
  );
}
