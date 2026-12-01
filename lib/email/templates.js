import { SITE_URL, SUPPORT_EMAIL } from '@/lib/site';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function layout({ heading, body, cta, ctaUrl, footer }) {
  const html = `<!doctype html><html><body style="margin:0;background:#fafaf9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1a1a19">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fff;border:1px solid #e5e5e3;border-radius:14px">
<tr><td style="padding:28px">
<p style="margin:0 0 20px;font-weight:700;font-size:18px">Habit Hub</p>
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.25">${esc(heading)}</h1>
<p style="margin:0 0 24px;color:#4a4a47;line-height:1.5">${esc(body)}</p>
<p style="margin:0 0 24px"><a href="${esc(ctaUrl)}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px">${esc(cta)}</a></p>
<p style="margin:0;color:#6b6b68;font-size:13px;line-height:1.5">${esc(footer)} Questions? Reply to this email or write to ${esc(SUPPORT_EMAIL)}.</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `${heading}\n\n${body}\n\n${cta}: ${ctaUrl}\n\n${footer} Questions? Reply to this email or write to ${SUPPORT_EMAIL}.\n`;
  return { html, text };
}

export function welcomeEmail() {
  return {
    subject: 'Welcome to Habit Hub',
    ...layout({
      heading: 'Welcome to Habit Hub',
      body: 'Your account is ready. Add the first habit you want to keep and check it off today: a streak starts with one day.',
      cta: 'Add your first habit',
      ctaUrl: `${SITE_URL}/app`,
      footer: "You're getting this because you created a Habit Hub account.",
    }),
  };
}

const authCopy = {
  signup: { subject: 'Confirm your Habit Hub account', heading: 'Confirm your email', body: 'Press the button to confirm your email address and finish creating your account.', cta: 'Confirm email', next: '/app' },
  invite: { subject: 'You have been invited to Habit Hub', heading: 'Join Habit Hub', body: 'Press the button to accept the invitation and set up your account.', cta: 'Accept invitation', next: '/app' },
  magiclink: { subject: 'Your Habit Hub sign-in link', heading: 'Sign in to Habit Hub', body: 'Press the button to sign in. The link works once and expires soon.', cta: 'Sign in', next: '/app' },
  recovery: { subject: 'Reset your Habit Hub password', heading: 'Reset your password', body: 'Press the button to choose a new password. If you did not ask for this, you can ignore this email.', cta: 'Choose a new password', next: '/reset-password' },
  email_change: { subject: 'Confirm your new email for Habit Hub', heading: 'Confirm your new email', body: 'Press the button to confirm the change to your email address.', cta: 'Confirm new email', next: '/app' },
};

export function authEmail(type, tokenHash) {
  const c = authCopy[type];
  if (!c) return null;
  const url = `${SITE_URL}/auth/confirm?token_hash=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(type)}&next=${encodeURIComponent(c.next)}`;
  return {
    subject: c.subject,
    ...layout({ heading: c.heading, body: c.body, cta: c.cta, ctaUrl: url, footer: 'This link can be used once.' }),
  };
}
