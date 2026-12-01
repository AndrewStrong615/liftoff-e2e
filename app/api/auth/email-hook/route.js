import { createHmac, timingSafeEqual } from 'node:crypto';
import * as Sentry from '@sentry/nextjs';
import { sendEmail } from '@/lib/email/send';
import { authEmail } from '@/lib/email/templates';

// Supabase "Send Email" auth hook: Supabase calls this instead of sending auth emails itself,
// so confirmation and password reset emails come from our own domain through Resend.
function verify(body, headers) {
  const secret = process.env.SEND_EMAIL_HOOK_SECRET || '';
  const key = Buffer.from(secret.replace(/^v1,whsec_/, ''), 'base64');
  const id = headers.get('webhook-id');
  const timestamp = headers.get('webhook-timestamp');
  const signatures = headers.get('webhook-signature');
  if (!key.length || !id || !timestamp || !signatures) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest();
  return signatures.split(' ').some((s) => {
    const sig = Buffer.from(s.replace(/^v1,/, ''), 'base64');
    return sig.length === expected.length && timingSafeEqual(sig, expected);
  });
}

export async function POST(request) {
  const body = await request.text();
  if (!verify(body, request.headers)) return Response.json({ error: 'Bad signature' }, { status: 401 });

  const { user, email_data: data } = JSON.parse(body);
  try {
    const tokenHash = data.email_action_type === 'email_change' && data.token_hash_new ? data.token_hash_new : data.token_hash;
    const mail = authEmail(data.email_action_type, tokenHash);
    if (!mail) throw new Error(`No template for ${data.email_action_type}`);
    await sendEmail({ to: user.new_email && data.email_action_type === 'email_change' ? user.new_email : user.email, ...mail });
    return Response.json({});
  } catch (error) {
    Sentry.captureException(error);
    return Response.json({ error: { http_code: 500, message: 'Could not send the email' } }, { status: 500 });
  }
}
