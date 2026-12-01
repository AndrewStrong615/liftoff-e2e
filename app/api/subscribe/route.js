import * as Sentry from '@sentry/nextjs';
import { createAdminClient } from '@/lib/supabase/admin';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Landing page "get updates" form. Needs the consent box ticked.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  const email = String(body.email || '').trim().toLowerCase();
  if (body.website) return Response.json({ ok: true }); // honeypot field: bots fill it in
  if (!EMAIL.test(email) || email.length > 254) return Response.json({ error: 'Enter a valid email address' }, { status: 400 });
  if (body.consent !== true) return Response.json({ error: 'Please tick the box to agree' }, { status: 400 });

  const { error } = await createAdminClient().from('email_signups').upsert({ email, consent: true }, { onConflict: 'email', ignoreDuplicates: true });
  if (error) {
    Sentry.captureException(error);
    return Response.json({ error: 'Could not save your email. Please try again.' }, { status: 500 });
  }
  return Response.json({ ok: true });
}
