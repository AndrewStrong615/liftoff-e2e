import { EMAIL_FROM, SUPPORT_EMAIL } from '@/lib/site';

// Server only. Sends through Resend; RESEND_API_KEY lives in the host's server env vars.
export async function sendEmail({ to, subject, html, text }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: EMAIL_FROM, to, reply_to: SUPPORT_EMAIL, subject, html, text }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}: ${await res.text()}`);
  return res.json();
}
