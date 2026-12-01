'use client';
import { useState } from 'react';
import { identify, track } from '@/lib/analytics';
import { createClient } from '@/lib/supabase/client';

export default function AuthForm({ mode }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    const supabase = createClient();
    if (signup) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/confirm?next=/app` },
      });
      if (error) setError(error.message);
      else {
        if (data.user) identify(data.user.id, { email });
        track('signed_up', { method: 'email' });
        if (data.session) location.assign('/app');
        else setMessage('Check your email for a link to confirm your account.');
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else {
        identify(data.user.id, { email });
        track('signed_in', { method: 'email' });
        location.assign('/app');
      }
    }
    setBusy(false);
  }

  return (
    <main className="auth">
      <h1>{signup ? 'Create your account' : 'Sign in'}</h1>
      <form onSubmit={submit} className="stack">
        <label>
          Email
          <input data-testid="signup-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <label>
          Password
          <input data-testid="signup-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={signup ? 'new-password' : 'current-password'} minLength={8} required />
        </label>
        <button data-testid="signup-submit" className="btn primary" disabled={busy}>{signup ? 'Sign up' : 'Sign in'}</button>
        {error ? <p className="error" role="alert">{error}</p> : null}
        {message ? <p className="note" role="status">{message}</p> : null}
      </form>
      {signup ? (
        <p className="note">By signing up you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>. Already have an account? <a href="/login">Sign in</a></p>
      ) : (
        <p className="note"><a href="/forgot-password">Forgot your password?</a> · New here? <a href="/signup">Create an account</a></p>
      )}
    </main>
  );
}
