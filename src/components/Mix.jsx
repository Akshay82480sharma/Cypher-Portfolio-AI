import { percent, short } from '../lib/format.js';

/** Bars on one scale, with a gold line where the chosen mix would be. */
export function Mix({ rows, moves = false }) {
  const top = Math.max(1, ...rows.flatMap((r) => [r.percent, r.target]));
  return (
    <ul className="mix">
      {rows.map((r) => (
        <li key={r.type}>
          <div className="row"><span>{r.name}</span><span className="num"><b>{percent(r.percent, 0)}</b> <span className="soft">target {r.target}%</span></span></div>
          <div className="track" aria-hidden="true">
            <i style={{ width: `${(r.percent / top) * 100}%` }} />
            <u style={{ left: `${(r.target / top) * 100}%` }} />
          </div>
          {moves && <p className="small soft" style={{ marginTop: 6 }}>{Math.abs(r.percent - r.target) < 1 ? 'On target' : `${short(Math.abs(r.move))} ${r.move > 0 ? 'under' : 'over'}`}</p>}
        </li>
      ))}
    </ul>
  );
}

export const MixKey = () => <p className="small soft"><span className="key" aria-hidden="true" />Gold line: the mix you chose</p>;
