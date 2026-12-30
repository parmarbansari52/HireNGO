import { useEffect, useState } from 'react';
import { fetchFAQs } from '../services/publicService';

export default function FaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFAQs().then((result) => setFaqs(result.items)).catch(() => setError('Could not load FAQs. Please try again later.')).finally(() => setLoading(false));
  }, []);

  return (
    <main className="public-page">
      <section className="public-hero compact-hero">
        <p className="eyebrow">A few helpful answers</p>
        <h1>Frequently asked questions</h1>
        <p>Learn how to explore opportunities and connect with purpose-driven organizations.</p>
      </section>
      <section className="faq-content">
        {loading && <div className="empty-state">Loading answers...</div>}
        {error && <div className="empty-state">{error}</div>}
        {!loading && !error && faqs.map((faq) => (
          <details className="faq-item" key={faq._id}>
            <summary><span>{faq.question}</span><span aria-hidden="true">+</span></summary>
            <p>{faq.answer}</p>
          </details>
        ))}
        {!loading && !error && !faqs.length && <div className="empty-state">FAQs are being prepared. Please check back soon.</div>}
      </section>
    </main>
  );
}
