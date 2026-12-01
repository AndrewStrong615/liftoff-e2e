import './globals.css';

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
            <a href="/app" className="btn">Open the app</a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
