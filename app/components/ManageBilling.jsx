'use client';
import { useState } from 'react';

// Opens the Stripe customer portal: update the card, see invoices, cancel.
export default function ManageBilling() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function go() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/portal', { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.url) throw new Error(body.error || 'Could not open billing');
      location.assign(body.url);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <>
      <button className="link" onClick={go} disabled={busy}>{busy ? 'Opening…' : 'Manage billing'}</button>
      {error ? <span className="error" role="alert"> {error}</span> : null}
    </>
  );
}
