'use client';
import { useState } from 'react';

export default function Form({ slug, questions, thanks }) {
  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [state, setState] = useState('idle');
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setState('busy'); setErr('');
    const r = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, author, rating, text }) });
    const d = await r.json();
    if (d.ok) setState('done'); else { setErr(d.error || 'Could not send.'); setState('idle'); }
  }
  if (state === 'done') return <div className="card"><b>{thanks || 'Thank you!'}</b></div>;
  return (
    <form onSubmit={submit} className="card">
      <label>Your rating</label>
      <div className="stars" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)} aria-label={n + ' stars'}>★</button>
        ))}
      </div>
      <label htmlFor="text">Your review</label>
      {questions.length > 0 && <ul className="prompts">{questions.map((q, i) => <li key={i}>{q}</li>)}</ul>}
      <textarea id="text" value={text} onChange={(e) => setText(e.target.value)} required />
      <label htmlFor="author">Your name</label>
      <input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} required />
      {err && <p style={{ color: 'var(--bad)' }}>{err}</p>}
      <div className="row"><button disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Send review'}</button></div>
    </form>
  );
}
