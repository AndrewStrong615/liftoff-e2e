'use client';
import { useEffect, useState } from 'react';
import { track } from '@/lib/analytics';

// Starts Stripe Checkout. Signed-out visitors are sent to sign up first.
export default function UpgradeButton({ className = 'btn primary', children = 'Upgrade to Pro' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    track('paywall_viewed', { path: location.pathname });
  }, []);

  async function go() {
    setBusy(true);
    setError('');
    track('upgrade_clicked');
    try {
      const res = await fetch('/api/checkout', { method: 'POST' });
      if (res.status === 401) return location.assign('/signup');
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.url) throw new Error(body.error || 'Could not start checkout');
      location.assign(body.url);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <>
      <button data-testid="upgrade-button" className={className} onClick={go} disabled={busy}>{busy ? 'Opening checkout…' : children}</button>
      {error ? <p className="error" role="alert">{error}</p> : null}
    </>
  );
}
