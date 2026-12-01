import './globals.css';
import AuthNav from './components/AuthNav';

export const metadata = {
  title: 'Habit Hub',
  description: 'Build better daily habits, one check at a time.',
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
      </body>
    </html>
  );
}
