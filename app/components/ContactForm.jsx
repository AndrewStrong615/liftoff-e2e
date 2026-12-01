'use client';
import { useState } from 'react';
import { track } from '@/lib/analytics';

export default function ContactForm({ source = 'contact' }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setState('busy');
    setError('');
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, message, website, source, version: process.env.NEXT_PUBLIC_APP_VERSION }),
    });
    if (res.ok) {
      track('feedback_sent', { source });
      setState('done');
    } else {
      setError((await res.json().catch(() => ({}))).error || 'Something went wrong. Please try again.');
      setState('idle');
    }
  }

  if (state === 'done') return <p role="status">Thanks! Your message is in.</p>;
  return (
    <form onSubmit={submit} className="stack" data-testid="contact-form">
      <label>
        Your message
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={6} maxLength={5000} required />
      </label>
      <label>
        Email (optional, only if you want a reply)
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <button className="btn primary" disabled={state === 'busy'}>Send</button>
      {error ? <p className="error" role="alert">{error}</p> : null}
    </form>
  );
}
