import { useEffect, useRef, useState } from 'react';
import { ArrowRight, SendHorizontal } from 'lucide-react';
import { Facts } from '../components/ui.jsx';
import { answer, QUESTIONS } from '../lib/answers.js';
import { useStore } from '../store.jsx';

const PLACES = { overview: 'overview', holdings: 'your holdings', checks: 'all checks', goals: 'your goals' };

export function Ask() {
  const store = useStore();
  const [turns, setTurns] = useState([]);
  const [text, setText] = useState('');
  const last = useRef(null);
  useEffect(() => { last.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [turns.length]);
  const ask = (question) => {
    if (!question.trim()) return;
    setTurns((all) => [...all, { question: question.trim(), reply: answer(question, store) }]);
    setText('');
  };
  return (
    <div style={{ maxWidth: 720, margin: 'auto' }}>
      <div className="head">
        <h1>Ask about your money</h1>
        <p>Answers are worked out from your own numbers by fixed rules. No AI model is used and nothing leaves this browser.</p>
      </div>
      <ol className="chat" aria-live="polite">
        {turns.map(({ question, reply }, i) => (
          <li key={i} ref={i === turns.length - 1 ? last : null} className="turn">
            <p className="q">{question}</p>
            <div className="panel">
              <p style={{ fontSize: '1.1rem', marginBottom: reply.lines ? 10 : 0 }}>{reply.text}</p>
              {reply.lines && <Facts rows={reply.lines} />}
              {reply.go && <a className="link" href={`#/${reply.go}`}>See {PLACES[reply.go]} <ArrowRight size={18} aria-hidden="true" /></a>}
            </div>
          </li>
        ))}
      </ol>
      <div className="pills" style={{ marginBottom: 14 }}>
        {QUESTIONS.map((q) => <button key={q} type="button" className="pill" style={{ color: 'var(--ink)' }} onClick={() => ask(q)}>{q}</button>)}
      </div>
      <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
        <input aria-label="Your question" placeholder="Or name a holding, like TCS" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} />
        <button type="submit" className="btn main" aria-label="Ask" disabled={!text.trim()}><SendHorizontal size={20} aria-hidden="true" /></button>
      </form>
    </div>
  );
}
