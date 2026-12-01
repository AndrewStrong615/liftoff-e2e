import { SUPPORT_EMAIL } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="foot">
      <span>© Habit Hub</span>
      <nav>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/pricing">Pricing</a>
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
      </nav>
    </footer>
  );
}
