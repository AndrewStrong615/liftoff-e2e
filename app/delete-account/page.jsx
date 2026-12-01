'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function DeleteAccount() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    if (!confirm('Delete your account and all your habits? This cannot be undone.')) return;
    setBusy(true);
    setError('');
    const res = await fetch('/api/account/delete', { method: 'POST' });
    if (!res.ok) {
      setError('Something went wrong. Use the contact page and we will delete it for you.');
      setBusy(false);
      return;
    }
    await createClient().auth.signOut();
    location.assign('/?deleted=1');
  }

  return (
    <main className="auth">
      <h1>Delete your account</h1>
      <p>Deleting your account permanently removes your sign-in, your habits and your check-in history from Habit Hub. It cannot be undone.</p>
      <p className="note">To delete it, sign in, open this page and press the button below. If you cannot sign in, ask us from the <a href="/contact">contact page</a> and we will delete it for you.</p>
      <button className="btn danger" onClick={remove} disabled={busy}>Delete my account</button>
      {error ? <p className="error" role="alert">{error}</p> : null}
    </main>
  );
}
