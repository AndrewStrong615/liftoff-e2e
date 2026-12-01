import './globals.css';
import AuthNav from './components/AuthNav';
import Footer from './components/Footer';
import { SITE_URL } from '@/lib/site';

const description = 'Build better daily habits, one check at a time. Daily check-ins and streaks, free to start.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Habit Hub: build daily habits', template: '%s · Habit Hub' },
  description,
  openGraph: { title: 'Habit Hub: keep the habits that matter', description, url: '/', siteName: 'Habit Hub', type: 'website' },
  twitter: { card: 'summary_large_image', title: 'Habit Hub: keep the habits that matter', description },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <a href="/" className="brand">Habit Hub</a>
          <nav>
            <a href="/pricing">Pricing</a>
            <AuthNav />
          </nav>
        </header>
        {children}
        <Footer />
      </body>
    </html>
  );
}
