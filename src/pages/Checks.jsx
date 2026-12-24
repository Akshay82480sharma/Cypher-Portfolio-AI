import { CheckList } from '../components/CheckList.jsx';
import { Mix, MixKey } from '../components/Mix.jsx';
import { Segments } from '../components/ui.jsx';
import { MIXES } from '../lib/portfolio.js';
import { useStore } from '../store.jsx';

export function Checks() {
  const { checks, mix, plan, change } = useStore();
  const passed = checks.filter((c) => c.ok).length;
  return (
    <>
      <div className="head">
        <h1>{passed} of {checks.length} checks pass</h1>
        <p>Each check compares your holdings with a fixed limit. They are common rules of thumb, not financial advice.</p>
      </div>
      <div className="two">
        <section className="panel" aria-label="Checks"><CheckList checks={[...checks].sort((a, b) => a.ok - b.ok)} reasons /></section>
        <section className="panel" aria-labelledby="target">
          <h2 id="target" style={{ marginBottom: 12 }}>Your mix against a target</h2>
          <Segments label="Target mix" options={Object.entries(MIXES).map(([id, m]) => [id, m.name])} value={plan} onChange={(next) => change({ plan: next })} />
          <Mix rows={mix} moves />
          <MixKey />
          <p className="small soft" style={{ marginTop: 8 }}>Selling can mean tax and fees. Adding new money to the kinds that are under is often cheaper.</p>
        </section>
      </div>
    </>
  );
}
