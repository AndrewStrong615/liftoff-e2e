export const metadata = { title: 'Pricing · Habit Hub' };

export default function Pricing() {
  return (
    <main className="pricing">
      <h1>Pricing</h1>
      <div className="plans">
        <section className="plan">
          <h2>Free</h2>
          <p className="price">$0</p>
          <p>Up to 3 habits.</p>
          <a href="/app" className="btn">Start free</a>
        </section>
        <section className="plan">
          <h2>Pro</h2>
          <p className="price">$5<span>/month</span></p>
          <p>Unlimited habits, streak history and reminders.</p>
          <button className="btn primary" disabled>Upgrade (coming soon)</button>
        </section>
      </div>
    </main>
  );
}
