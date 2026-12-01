'use client';
import { useEffect, useState } from 'react';

const FREE_LIMIT = 3;
const today = () => new Date().toISOString().slice(0, 10);

// Habits are kept in this browser for now.
function load() {
  try {
    return JSON.parse(localStorage.getItem('habits') || '[]');
  } catch {
    return [];
  }
}

function streak(days) {
  let n = 0;
  const d = new Date();
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if (!days.includes(key)) return n;
    n += 1;
    d.setDate(d.getDate() - 1);
  }
}

export default function AppPage() {
  const [habits, setHabits] = useState([]);
  const [name, setName] = useState('');
  useEffect(() => setHabits(load()), []);
  useEffect(() => localStorage.setItem('habits', JSON.stringify(habits)), [habits]);

  const add = (e) => {
    e.preventDefault();
    if (!name.trim() || habits.length >= FREE_LIMIT) return;
    setHabits([...habits, { id: crypto.randomUUID(), name: name.trim(), days: [] }]);
    setName('');
  };
  const toggle = (id) => setHabits(habits.map((h) => (h.id !== id ? h : { ...h, days: h.days.includes(today()) ? h.days.filter((d) => d !== today()) : [...h.days, today()] })));
  const remove = (id) => setHabits(habits.filter((h) => h.id !== id));

  return (
    <main className="app">
      <h1>Your habits</h1>
      <form onSubmit={add} className="add">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Read 10 pages" aria-label="New habit" />
        <button className="btn primary" disabled={habits.length >= FREE_LIMIT}>Add</button>
      </form>
      {habits.length >= FREE_LIMIT ? <p className="note">Free plan: 3 habits. <a href="/pricing">Go Pro</a> for unlimited.</p> : null}
      <ul className="habits">
        {habits.map((h) => (
          <li key={h.id}>
            <label>
              <input type="checkbox" checked={h.days.includes(today())} onChange={() => toggle(h.id)} />
              {h.name}
            </label>
            <span className="streak">{streak(h.days)} day streak</span>
            <button className="link" onClick={() => remove(h.id)} aria-label={`Remove ${h.name}`}>Remove</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
