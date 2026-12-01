'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AuthNav() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (user === undefined) return <a href="/login" className="btn">Sign in</a>;
  if (!user) {
    return (
      <>
        <a href="/login">Sign in</a>
        <a href="/signup" className="btn primary">Sign up</a>
      </>
    );
  }
  return (
    <>
      <a href="/app" className="btn">Open the app</a>
      <form action="/auth/signout" method="post">
        <button className="link">Sign out</button>
      </form>
    </>
  );
}
