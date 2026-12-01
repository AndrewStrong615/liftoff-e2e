'use client';
import { useState } from 'react';
import { track } from '@/lib/analytics';

export default function SubscribeForm() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setState('busy');
    setError('');
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, consent, website }),
    });
    if (res.ok) {
      track('email_captured');
      setState('done');
    } else {
      setError((await res.json().catch(() => ({}))).error || 'Something went wrong. Please try again.');
      setState('idle');
    }
  }

  if (state === 'done') return <p role="status">Thanks! We'll email you about Habit Hub news.</p>;
  return (
    <form onSubmit={submit} className="subscribe" data-testid="subscribe-form">
      <div className="row">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email address" autoComplete="email" required />
        <button className="btn primary" disabled={state === 'busy'}>Get updates</button>
      </div>
      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        Email me Habit Hub news and tips. I can unsubscribe any time. See the <a href="/privacy">Privacy Policy</a>.
      </label>
      {error ? <p className="error" role="alert">{error}</p> : null}
    </form>
  );
}
