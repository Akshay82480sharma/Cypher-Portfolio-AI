import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Dialog, Field, MoneyField } from '../components/ui.jsx';
import { monthYear, percent, rupees, short } from '../lib/format.js';
import { checkGoal, grow } from '../lib/goals.js';
import { useStore } from '../store.jsx';

const SWING = 3;

export function Goals() {
  const { goals, change } = useStore();
  const [picked, setPicked] = useState(null);
  const [adding, setAdding] = useState(false);
  const goal = goals.find((g) => g.id === picked) ?? goals[0];
  return (
    <>
      <div className="head">
        <h1>Your goals</h1>
        <button type="button" className="btn main" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" />New goal</button>
      </div>
      {!goal && <div className="panel soft">No goals yet. Add one to see what it takes each month.</div>}
      {goal && (
        <div className="goals-grid">
          <div className="goal-list">
            {goals.map((g) => (
              <button key={g.id} type="button" className="goal" data-goal={g.id} aria-pressed={g.id === goal.id} onClick={() => setPicked(g.id)}>
                <span className="row"><b>{g.name}</b><span className={`tag ${g.onPace ? 'up' : 'down'}`}>{g.onPace ? 'On pace' : 'Behind'}</span></span>
                <span className="track" aria-hidden="true" style={{ margin: 0 }}><i style={{ width: `${g.percent}%` }} /></span>
                <span className="small soft num">{short(g.saved)} of {short(g.target)}, {monthYear(g.by)}</span>
              </button>
            ))}
          </div>
          <Detail key={goal.id} goal={goal} onSave={(next) => change((old) => ({ goals: old.goals.map((g) => (g.id === goal.id ? { ...g, ...next } : g)) }))} onRemove={() => change((old) => ({ goals: old.goals.filter((g) => g.id !== goal.id) }))} />
        </div>
      )}
      {adding && <NewGoal onClose={() => setAdding(false)} onAdd={(g) => { change((old) => ({ goals: [...old.goals, g] })); setPicked(g.id); }} />}
    </>
  );
}

function Detail({ goal, onSave, onRemove }) {
  const [monthly, setMonthly] = useState(goal.monthly);
  const [growth, setGrowth] = useState(goal.growth);
  const [removing, setRemoving] = useState(false);
  const tried = checkGoal({ ...goal, monthly, growth });
  const changed = monthly !== goal.monthly || growth !== goal.growth;
  const low = grow(goal.saved, monthly, growth - SWING, tried.months);
  const high = grow(goal.saved, monthly, growth + SWING, tried.months);
  const step = Math.max(1, Math.round(tried.months / 48));
  const data = tried.line.map((value, month) => ({ month, value, range: [low[month], high[month]] })).filter((d) => d.month % step === 0 || d.month === tried.months);
  const most = Math.max(20000, Math.ceil((Math.max(goal.monthly, Number.isFinite(goal.needed) ? goal.needed : 0) * 2) / 10000) * 10000);
  const yearly = tried.months > 30;
  const ceiling = Math.max(high.at(-1), goal.target * 1.08);
  const unit = [1, 2, 2.5, 5, 10].map((n) => n * 10 ** Math.floor(Math.log10(ceiling / 4))).find((n) => n >= ceiling / 4);
  const every = yearly ? Math.max(1, Math.ceil(tried.months / 72)) * 12 : 6;

  return (
    <section className="panel" aria-labelledby="goal-name">
      <h2 id="goal-name" className="soft" style={{ fontWeight: 500, fontSize: '1rem' }}>{goal.name}: {rupees(goal.target)} by {monthYear(goal.by)}</h2>
      <p className="verdict" id="verdict" aria-live="polite">
        {tried.months === 0 ? 'The date has passed. Set a new goal with a later one.'
          : tried.onPace ? <>On pace. You would have about <span className="up num">{short(tried.end)}</span>.</>
          : <>Short by about <span className="down num">{short(goal.target - tried.end)}</span>. It takes <span className="num">{rupees(Math.ceil(tried.needed / 100) * 100)}</span> a month.</>}
      </p>
      {tried.months > 0 && (
        <>
          <div className="chart" role="img" aria-label={`Savings growing from ${short(goal.saved)} to about ${short(tried.end)}, between ${short(low.at(-1))} and ${short(high.at(-1))} if growth is ${SWING} points lower or higher.`}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 14, right: 10, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#2c3c60" />
                <XAxis dataKey="month" type="number" domain={[0, tried.months]} ticks={Array.from({ length: Math.floor(tried.months / every) + 1 }, (_, i) => i * every)} tickFormatter={(m) => (m === 0 ? 'Now' : yearly ? `${m / 12} yr` : `${m} mo`)} tick={{ fill: '#a9b7d3', fontSize: 13 }} tickLine={false} axisLine={{ stroke: '#6d82ae' }} />
                <YAxis width={82} tickFormatter={(v) => short(v)} tick={{ fill: '#a9b7d3', fontSize: 13 }} tickLine={false} axisLine={false} domain={[0, unit * Math.ceil(ceiling / unit)]} ticks={Array.from({ length: Math.ceil(ceiling / unit) + 1 }, (_, i) => i * unit)} />
                <Tooltip content={<Tip />} cursor={{ stroke: '#6d82ae' }} />
                <Area dataKey="range" stroke="none" fill="#7393d6" fillOpacity={0.22} isAnimationActive={false} activeDot={false} />
                <Line dataKey="value" stroke="#9db7ee" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                <ReferenceLine y={goal.target} stroke="#f3bc4e" strokeWidth={2} label={{ value: `Goal ${short(goal.target)}`, position: 'insideTopLeft', fill: '#f3bc4e', fontSize: 14, dy: -20 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="small soft" style={{ marginBottom: 18 }}>The shaded part is growth {SWING} points lower or higher. Growth is a guess, not a promise.</p>
          <div className="form">
            <Slide id="monthly" label="Each month" value={monthly} text={rupees(monthly)} min={0} max={most} step={500} onChange={setMonthly} />
            <Slide id="growth" label="Growth a year" value={growth} text={percent(growth, 1)} min={0} max={18} step={0.5} onChange={setGrowth} />
          </div>
        </>
      )}
      <div className="actions">
        {changed && <button type="button" className="btn main" onClick={() => onSave({ monthly, growth })}>Save this plan</button>}
        {changed && <button type="button" className="btn" onClick={() => { setMonthly(goal.monthly); setGrowth(goal.growth); }}>Undo</button>}
        {!changed && (removing ? <button type="button" className="btn danger" onClick={onRemove}>Yes, remove it</button> : <button type="button" className="btn" onClick={() => setRemoving(true)}>Remove goal</button>)}
      </div>
    </section>
  );
}

const Slide = ({ id, label, text, onChange, ...input }) => (
  <div className="slide">
    <div><label htmlFor={id}>{label}</label><b className="num">{text}</b></div>
    <input id={id} type="range" aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} {...input} />
  </div>
);

function Tip({ active, payload }) {
  const d = active && payload?.[0]?.payload;
  if (!d) return null;
  return (
    <div className="tip">
      <b>{d.month < 12 ? `${d.month} months` : `${(d.month / 12).toFixed(1).replace('.0', '')} years`} from now</b>
      <div className="num">About {short(d.value)}</div>
      <div className="num soft">{short(d.range[0])} to {short(d.range[1])}</div>
    </div>
  );
}

function NewGoal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', target: '', saved: '0', monthly: '', by: '', growth: '9' });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const next = new Date(Date.now() + 32 * 864e5).toISOString().slice(0, 7);
  const submit = (event) => {
    event.preventDefault();
    const [y, m] = form.by.split('-').map(Number);
    if (!y || !m || !(Number(form.target) > 0)) return;
    onAdd({ id: crypto.randomUUID(), name: form.name.trim(), target: Number(form.target), saved: Number(form.saved) || 0, monthly: Number(form.monthly) || 0, by: new Date(y, m - 1, 1, 12).toISOString(), growth: Number(form.growth) });
    onClose();
  };
  return (
    <Dialog title="New goal" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <Field className="wide" label="What is it for?" required maxLength={40} value={form.name} onChange={set('name')} />
        <MoneyField label="Amount needed (₹)" value={form.target} onChange={set('target')} />
        <Field label="Needed by" type="month" required min={next} value={form.by} onChange={set('by')} />
        <MoneyField label="Saved so far (₹)" value={form.saved} onChange={set('saved')} />
        <MoneyField label="You add each month (₹)" value={form.monthly} onChange={set('monthly')} />
        <MoneyField className="wide" label="Growth you expect, % a year" max="18" value={form.growth} onChange={set('growth')} />
        <button type="submit" className="btn main wide">Add goal</button>
      </form>
    </Dialog>
  );
}
