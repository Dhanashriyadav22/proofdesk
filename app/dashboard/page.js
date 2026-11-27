'use client';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [key, setKey] = useState('');
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [origin, setOrigin] = useState('');

  async function load(k) {
    const r = await fetch('/api/dashboard?key=' + k);
    const d = await r.json();
    if (d.error) setErr(d.error); else setData(d);
  }
  useEffect(() => {
    setOrigin(location.origin);
    const k = new URLSearchParams(location.search).get('key') || localStorage.getItem('pd_key') || '';
    if (!k) { setErr('No key. Create a workspace on the home page.'); return; }
    localStorage.setItem('pd_key', k); setKey(k); load(k);
  }, []);

  async function patch(id, body) {
    await fetch('/api/dashboard', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, id, ...body }) });
    load(key);
  }
  if (err) return <main><h1>Dashboard</h1><p style={{ color: 'var(--bad)' }}>{err}</p><a href="/">Back home</a></main>;
  if (!data) return <main><p className="mute">Loading…</p></main>;

  const mcp = `${origin}/api/mcp?key=${key}`;
  return (
    <main>
      <h1>Your workspace</h1>
      <div className="card">
        <b>Connect Claude</b>
        <p className="mute">In Claude: Settings → Connectors → Add custom connector. Name it Proofdesk and paste this link:</p>
        <pre>{mcp}</pre>
        <button className="sm ghost" onClick={() => navigator.clipboard.writeText(mcp)}>Copy link</button>
        <p className="mute" style={{ marginTop: 12 }}>Keep this link private. It is your login.</p>
      </div>
      {data.campaigns.length === 0 && <div className="card">No campaigns yet. Ask Claude: "Create a testimonial page for my business."</div>}
      {data.campaigns.map((c) => (
        <section key={c.id}>
          <h2>{c.title}</h2>
          <p className="mute">Share: <a href={`/c/${c.slug}`} target="_blank">{origin}/c/{c.slug}</a></p>
          <pre>{`<div data-proofdesk="${c.slug}"></div>\n<script src="${origin}/widget.js" async></script>`}</pre>
          {c.testimonials.length === 0 && <div className="card mute">No reviews yet.</div>}
          {c.testimonials.map((t) => <Item key={t.id + t.text + t.status} t={t} patch={patch} />)}
        </section>
      ))}
    </main>
  );
}

function Item({ t, patch }) {
  const [text, setText] = useState(t.text);
  const [author, setAuthor] = useState(t.author);
  const dirty = text !== t.text || author !== t.author;
  return (
    <div className="card">
      <div className="row" style={{ marginTop: 0 }}>
        <span style={{ color: 'var(--star)' }}>{'★'.repeat(t.rating)}</span>
        <span className={'tag ' + t.status}>{t.status}</span>
      </div>
      <textarea style={{ minHeight: 80, marginTop: 10 }} value={text} onChange={(e) => setText(e.target.value)} aria-label="Review text" />
      <input style={{ marginTop: 8 }} value={author} onChange={(e) => setAuthor(e.target.value)} aria-label="Author" />
      <div className="row">
        {dirty && <button className="sm" onClick={() => patch(t.id, { text, author })}>Save edits</button>}
        {t.status !== 'approved' && <button className="sm" onClick={() => patch(t.id, { status: 'approved' })}>Approve</button>}
        {t.status !== 'hidden' && <button className="sm ghost" onClick={() => patch(t.id, { status: 'hidden' })}>Hide</button>}
      </div>
    </div>
  );
}
