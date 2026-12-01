import ContactForm from '../components/ContactForm';

export const metadata = { title: 'Support' };

export default async function Contact({ searchParams }) {
  const { from } = await searchParams;
  return (
    <main className="auth">
      <h1>Support and feedback</h1>
      <p className="lead">Questions, bugs, ideas or account help: tell us here and we'll read every message. Add your email if you'd like a reply.</p>
      <ContactForm source={from === 'app' ? 'app' : 'contact'} />
    </main>
  );
}
