'use client';
import { useState } from 'react';

export default function Home() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function start() {
    setBusy(true); setErr('');
    const r = await fetch('/api/signup', { method: 'POST' });
    const d = await r.json();
    if (d.key) { localStorage.setItem('pd_key', d.key); location.href = '/dashboard?key=' + d.key; }
    else { setErr(d.error || 'Something went wrong.'); setBusy(false); }
  }
  return (
    <main>
      <h1>Ask Claude for a testimonial page. Proofdesk keeps it live.</h1>
      <p className="mute">Tell Claude about your shop. It writes the questions and the thank-you. Your customers submit reviews on a real page, you approve them, and a widget shows them on your site.</p>
      <div className="row"><button onClick={start} disabled={busy}>{busy ? 'Creating…' : 'Create my free workspace'}</button></div>
      {err && <p style={{ color: 'var(--bad)' }}>{err}</p>}
      <h2>How it works</h2>
      <div className="card"><b>1. Connect Claude.</b> Paste one link into Claude's connector settings.</div>
      <div className="card"><b>2. Ask.</b> "Set up a testimonial page for my Etsy planner shop."</div>
      <div className="card"><b>3. Collect.</b> Share the link. Reviews wait for your approval.</div>
      <div className="card"><b>4. Show.</b> Paste one embed snippet on your site.</div>
    </main>
  );
}
