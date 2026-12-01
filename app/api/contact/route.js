import * as Sentry from '@sentry/nextjs';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Support and feedback messages from /contact. Anyone can send one; signed-in users are linked to theirs.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // honeypot field: bots fill it in

  const message = String(body.message || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  if (!message) return Response.json({ error: 'Please write a message' }, { status: 400 });
  if (message.length > 5000) return Response.json({ error: 'That message is too long (5000 characters max)' }, { status: 400 });
  if (email && (!EMAIL.test(email) || email.length > 254)) return Response.json({ error: 'That email address looks wrong' }, { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  // Simple flood guard: at most 100 messages an hour across the whole app.
  const since = new Date(Date.now() - 3600 * 1000).toISOString();
  const { count } = await admin.from('contact_messages').select('id', { count: 'exact', head: true }).gte('created_at', since);
  if (count >= 100) return Response.json({ error: 'Too many messages right now. Please try again later.' }, { status: 429 });

  // Inserted as the caller (anon or signed in), so the table's row-level security policy applies.
  const { error } = await supabase.from('contact_messages').insert({
    user_id: user?.id ?? null,
    email: email || user?.email || null,
    message,
    source: body.source === 'app' ? 'app' : 'contact',
    app_version: String(body.version || '').slice(0, 40) || null,
  });
  if (error) {
    Sentry.captureException(error);
    return Response.json({ error: 'Could not send your message. Please try again.' }, { status: 500 });
  }
  return Response.json({ ok: true });
}
