'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const { error } = await createClient().auth.updateUser({ password });
    if (error) setError(error.message);
    else location.assign('/app');
  }

  return (
    <main className="auth">
      <h1>Choose a new password</h1>
      <form onSubmit={submit} className="stack">
        <label>
          New password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} required />
        </label>
        <button className="btn primary">Update password</button>
        {error ? <p className="error" role="alert">{error}</p> : null}
      </form>
    </main>
  );
}
