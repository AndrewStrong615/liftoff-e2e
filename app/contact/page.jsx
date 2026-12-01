import ContactForm from '../components/ContactForm';

export const metadata = { title: 'Contact and feedback' };

export default function Contact() {
  return (
    <main className="auth">
      <h1>Contact and feedback</h1>
      <p className="lead">Questions, bugs, ideas or account help: tell us here and we'll read every message. Add your email if you'd like a reply.</p>
      <ContactForm />
    </main>
  );
}
