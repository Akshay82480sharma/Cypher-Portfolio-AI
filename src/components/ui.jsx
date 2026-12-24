import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function Dialog({ title, onClose, children }) {
  const box = useRef(null);
  const id = useId();
  useEffect(() => { if (!box.current.open) box.current.showModal(); }, []);
  return (
    <dialog ref={box} aria-labelledby={id} onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
      <div className="dlg-head">
        <h2 id={id}>{title}</h2>
        <button type="button" className="icon" aria-label="Close" onClick={() => box.current.close()}><X size={20} aria-hidden="true" /></button>
      </div>
      <div className="dlg">{children}</div>
    </dialog>
  );
}

export function Field({ label, className = '', children, ...input }) {
  const id = useId();
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children ? <select id={id} {...input}>{children}</select> : <input id={id} {...input} />}
    </div>
  );
}

export const MoneyField = (props) => <Field type="number" inputMode="decimal" step="any" min="0" required {...props} />;

export const Facts = ({ rows }) => (
  <dl className="facts">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
);

export const Segments = ({ label, options, value, onChange }) => (
  <div className="seg" role="group" aria-label={label}>
    {options.map(([id, name]) => <button key={id} type="button" data-option={id} aria-pressed={value === id} onClick={() => onChange(id)}>{name}</button>)}
  </div>
);
