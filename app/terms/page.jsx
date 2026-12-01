import { SUPPORT_EMAIL } from '@/lib/site';

export const metadata = { title: 'Terms of Service' };

export default function Terms() {
  return (
    <main className="legal">
      <h1>Terms of Service</h1>
      <p className="note">Last updated: December 1, 2026</p>
      <p>By creating an account or using Habit Hub you agree to these terms.</p>

      <h2>Using Habit Hub</h2>
      <p>You must give a real email address and keep your password safe. You are responsible for what happens under your account. Do not misuse the service: no attempts to break it, overload it, or access other people's data.</p>

      <h2>Plans</h2>
      <p>The free plan includes up to 3 habits. A paid Pro plan is planned; its price and billing terms will be shown before you buy, and you will be able to cancel at any time.</p>

      <h2>Your content</h2>
      <p>The habits you enter belong to you and are visible only to you. You give us permission to store and process them to run the service.</p>

      <h2>Deleting your account</h2>
      <p>You can delete your account at any time at <a href="/delete-account">/delete-account</a>. We may suspend or close accounts that break these terms.</p>

      <h2>No guarantees</h2>
      <p>Habit Hub is provided "as is". We work to keep it available and accurate, but we do not promise it will be uninterrupted or error free, and we are not liable for indirect losses to the extent the law allows. Habit Hub is not medical advice.</p>

      <h2>Changes and contact</h2>
      <p>We may update these terms and will change the date above when we do. Questions: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </main>
  );
}
