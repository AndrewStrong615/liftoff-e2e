'use client';
import { useCallback, useEffect, useState } from 'react';
import { track } from '@/lib/analytics';
import { createClient } from '@/lib/supabase/client';
import ManageBilling from '../components/ManageBilling';
import UpgradeButton from '../components/UpgradeButton';

const FREE_LIMIT = 3;

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dayKey(new Date());

function streak(days) {
  let n = 0;
  const d = new Date();
  for (;;) {
    if (!days.includes(dayKey(d))) return n;
    n += 1;
    d.setDate(d.getDate() - 1);
  }
}

export default function AppPage() {
  const [supabase] = useState(() => createClient());
  const [habits, setHabits] = useState([]);
  const [pro, setPro] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const [h, c, s] = await Promise.all([
      supabase.from('habits').select('id, name, created_at').order('created_at'),
      supabase.from('checkins').select('habit_id, day'),
      supabase.from('subscriptions').select('plan, status').maybeSingle(),
    ]);
    if (h.error || c.error) {
      setError('Could not load your habits. Please refresh.');
      return;
    }
    const days = {};
    for (const row of c.data) (days[row.habit_id] ||= []).push(row.day);
    setHabits(h.data.map((x) => ({ ...x, days: days[x.id] || [] })));
    setPro(s.data?.plan === 'pro' && ['active', 'trialing'].includes(s.data.status));
    setLoaded(true);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  // Back from Checkout: the webhook may take a few seconds to record the purchase, so keep checking for a bit.
  useEffect(() => {
    if (!loaded || pro || !new URLSearchParams(location.search).get('upgraded')) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      load();
      if (tries >= 15) clearInterval(timer);
    }, 2000);
    return () => clearInterval(timer);
  }, [loaded, pro, load]);

  const full = !pro && habits.length >= FREE_LIMIT;

  async function add(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || full) return;
    setError('');
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = await supabase.from('habits').insert({ name: trimmed, user_id: user.id });
    if (error) setError(error.message.includes('Free plan') ? 'Free plan is limited to 3 habits.' : 'Could not add the habit.');
    else {
      track('habit_added', { habit_count: habits.length + 1 });
      setName('');
    }
    await load();
  }

  async function toggle(h) {
    setError('');
    const done = h.days.includes(today());
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = done
      ? await supabase.from('checkins').delete().eq('habit_id', h.id).eq('day', today())
      : await supabase.from('checkins').insert({ habit_id: h.id, user_id: user.id, day: today() });
    if (error) setError('Could not save that check-in.');
    else if (!done) {
      track('habit_checked_in', { streak: streak([...h.days, today()]) });
      // Activated: the first check-in a person ever makes. The update matches only while activated_at is empty, so it fires once.
      const { data: first } = await supabase.from('profiles').update({ activated_at: new Date().toISOString() }).eq('id', user.id).is('activated_at', null).select('id');
      if (first?.length) track('activated');
    }
    await load();
  }

  async function remove(id) {
    setError('');
    const { error } = await supabase.from('habits').delete().eq('id', id);
    if (error) setError('Could not remove the habit.');
    await load();
  }

  return (
    <main className="app">
      <h1>Your habits</h1>
      <form onSubmit={add} className="add">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Read 10 pages" aria-label="New habit" maxLength={100} />
        <button className="btn primary" disabled={full}>Add</button>
      </form>
      {loaded && pro ? (
        <p className="note" data-testid="pro-active">Habit Hub Pro: unlimited habits. <ManageBilling /></p>
      ) : null}
      {loaded && !pro ? (
        <p className="note">
          {full ? 'Free plan: 3 habits, all in use. ' : 'Free plan: up to 3 habits. '}
          <UpgradeButton className="btn">Go Pro for $5/month</UpgradeButton>
        </p>
      ) : null}
      {error ? <p className="error" role="alert">{error}</p> : null}
      {loaded && habits.length === 0 ? <p className="note">No habits yet. Add the first one you want to keep.</p> : null}
      <ul className="habits">
        {habits.map((h) => (
          <li key={h.id}>
            <label>
              <input type="checkbox" checked={h.days.includes(today())} onChange={() => toggle(h)} />
              {h.name}
            </label>
            <span className="streak">{streak(h.days)} day streak</span>
            <button className="link" onClick={() => remove(h.id)} aria-label={`Remove ${h.name}`}>Remove</button>
          </li>
        ))}
      </ul>
      <p className="note">
        <a href="/contact?from=app">Send feedback</a>
        {' · '}
        <a href="/delete-account">Delete my account</a>
      </p>
    </main>
  );
}
