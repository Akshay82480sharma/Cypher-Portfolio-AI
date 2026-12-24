import { Check } from 'lucide-react';

export const CheckList = ({ checks, reasons = false }) => (
  <ul className="checks">
    {checks.map((c) => (
      <li key={c.id}>
        <span className={`mark ${c.ok ? 'ok' : 'no'}`} role="img" aria-label={c.ok ? 'Passes' : 'Needs a look'}>{c.ok ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : <b aria-hidden="true">!</b>}</span>
        <div>
          <h3>{c.ok ? c.title : c.now}</h3>
          <p className="soft">{c.ok ? `${c.now}. ` : ''}{c.limit}.</p>
          {reasons && !c.ok && <p className="soft small" style={{ marginTop: 3 }}>{c.why} {c.where && <a href={`#/${c.where}`}>See your goals</a>}</p>}
        </div>
      </li>
    ))}
  </ul>
);
