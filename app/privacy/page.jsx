import { SUPPORT_EMAIL } from '@/lib/site';

export const metadata = { title: 'Privacy Policy' };

export default function Privacy() {
  return (
    <main className="legal">
      <h1>Privacy Policy</h1>
      <p className="note">Last updated: December 1, 2026</p>
      <p>Habit Hub helps you build daily habits. This page explains what we collect, why, and who helps us run the service.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Account details:</b> your email address and a password (stored only as a hash).</li>
        <li><b>Your habits:</b> the habit names you add and the days you check them off.</li>
        <li><b>Usage and error data:</b> pages viewed and actions taken in the app (for example signing up or adding a habit), and technical details about errors.</li>
        <li><b>Updates list:</b> your email address, if you ask for updates on our home page and agree to it.</li>
      </ul>

      <h2>How we use it</h2>
      <p>To run your account, show your habits and streaks, send the emails you need (confirming your address, resetting a password, a welcome message), understand which parts of the app people use, fix errors, and, if you opted in, send you news about Habit Hub. We do not sell your data.</p>

      <h2>Services that process data for us</h2>
      <ul>
        <li><b>Supabase</b>: sign-in and database hosting.</li>
        <li><b>Vercel</b>: website hosting.</li>
        <li><b>Resend</b>: sending email.</li>
        <li><b>PostHog</b>: product analytics (pages and actions, linked to your account).</li>
        <li><b>Sentry</b>: error reporting (technical details and an anonymous account ID).</li>
        <li><b>Stripe</b>: when paid plans launch, payments will be handled by Stripe. We will not see or store your card number.</li>
      </ul>

      <h2>Cookies</h2>
      <p>We use cookies and local storage to keep you signed in, and our analytics tool may use them to recognise returning visitors.</p>

      <h2>Deleting your account</h2>
      <p>You can delete your account and everything in it at any time at <a href="/delete-account">/delete-account</a>. This removes your sign-in, habits and check-in history. You can also email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we will do it for you. To leave the updates list, reply to any update email or write to us.</p>

      <h2>Your rights</h2>
      <p>You can ask us for a copy of your data, to correct it, or to delete it. Write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>

      <h2>Changes</h2>
      <p>If we change this policy in a meaningful way we will update the date above.</p>
    </main>
  );
}
