import { useState } from 'react';
import { sendContactMessage } from '../services/publicService';

const initialForm = { name: '', email: '', subject: '', message: '' };

export default function ContactUs() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: '' }));
    setStatus('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setStatus('');
    setErrors({});
    try {
      const result = await sendContactMessage(form);
      setStatus(result.message);
      setForm(initialForm);
    } catch (requestError) {
      const response = requestError.response?.data;
      if (response?.errors && !Array.isArray(response.errors)) {
        setErrors(Object.fromEntries(Object.entries(response.errors).map(([field, issue]) => [field, typeof issue === 'string' ? issue : issue.message])));
      }
      setStatus(response?.message || 'We could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="public-page">
      <section className="public-hero compact-hero">
        <p className="eyebrow">We are here to help</p>
        <h1>Contact HireNGO</h1>
        <p>Questions about opportunities, your organization, or the platform? Send our team a message.</p>
      </section>
      <section className="contact-content">
        <div className="contact-copy"><h2>Let's make meaningful work easier to find.</h2><p>Complete the form and we will get back to you. Fields marked required must be filled out.</p></div>
        <form className="contact-form" onSubmit={submit} noValidate>
          {status && <p className={status.startsWith('Thanks') ? 'form-success' : 'form-error'} role="status">{status}</p>}
          <label>Name <input name="name" autoComplete="name" required maxLength="100" value={form.name} onChange={update} aria-invalid={Boolean(errors.name)} />{errors.name && <span className="field-error">{errors.name}</span>}</label>
          <label>Email <input name="email" type="email" autoComplete="email" required maxLength="254" value={form.email} onChange={update} aria-invalid={Boolean(errors.email)} />{errors.email && <span className="field-error">{errors.email}</span>}</label>
          <label>Subject <input name="subject" required minLength="3" maxLength="150" value={form.subject} onChange={update} aria-invalid={Boolean(errors.subject)} />{errors.subject && <span className="field-error">{errors.subject}</span>}</label>
          <label>Message <textarea name="message" required minLength="10" maxLength="5000" rows="6" value={form.message} onChange={update} aria-invalid={Boolean(errors.message)} />{errors.message && <span className="field-error">{errors.message}</span>}</label>
          <button className="primary-button" type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send message'}</button>
        </form>
      </section>
    </main>
  );
}
