import SubscribeForm from './components/SubscribeForm';

const faqs = [
  ['Is Habit Hub free?', 'Yes. The free plan lets you track up to 3 habits with daily check-ins and streaks. Pro, with unlimited habits, streak history and reminders, is coming soon at $5 a month.'],
  ['How do streaks work?', 'Check a habit off once a day. Every day in a row adds one to its streak. Miss a day and it starts again from zero.'],
  ['Do I need an account?', 'Yes, a free one. It keeps your habits safe and lets you open them from any device.'],
  ['Who can see my habits?', 'Only you. Your habits are private to your account, and you can delete your account and all its data at any time.'],
];

export default function Home() {
  return (
    <>
      <main className="hero">
        <h1>Keep the habits that matter.</h1>
        <p className="lead">Habit Hub turns the things you want to do every day into a streak you won't want to break.</p>
        <p>
          <a href="/signup" className="btn primary">Start free</a>
        </p>
        <div className="mock" aria-hidden="true">
          <div className="mock-row"><span className="tick on" />Read 10 pages<em>12 day streak</em></div>
          <div className="mock-row"><span className="tick on" />Stretch for 5 minutes<em>5 day streak</em></div>
          <div className="mock-row"><span className="tick" />Drink more water<em>0 day streak</em></div>
        </div>

        <ul className="features">
          <li><b>Daily check-ins.</b> One tap marks a habit done for today.</li>
          <li><b>Streaks.</b> See how many days in a row you've kept it up.</li>
          <li><b>Pro (coming soon).</b> Unlimited habits, history and reminders.</li>
        </ul>

        <section className="block">
          <h2>Simple pricing</h2>
          <div className="plans">
            <div className="plan"><h3>Free</h3><p className="price">$0</p><p>Up to 3 habits, check-ins and streaks.</p></div>
            <div className="plan"><h3>Pro</h3><p className="price">$5<span>/month</span></p><p>Unlimited habits, streak history and reminders. Coming soon.</p></div>
          </div>
        </section>

        <section className="block">
          <h2>Questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>

        <section className="block" id="updates">
          <h2>Get updates</h2>
          <p className="lead">New features and the Pro launch, in your inbox. No spam.</p>
          <SubscribeForm />
        </section>
      </main>
    </>
  );
}
