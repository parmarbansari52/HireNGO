import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOpportunity } from '../services/publicService';

function safeApplicationUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (['https:', 'http:'].includes(url.protocol)) return url.href;
    if (url.protocol === 'mailto:' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url.pathname)) return url.href;
    return '';
  } catch {
    return '';
  }
}

export default function OpportunityDetails({ type, label }) {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setItem(null);
    setError('');
    fetchOpportunity(type, id).then((result) => {
      if (active) setItem(result);
    }).catch(() => {
      if (active) setError(`${label} could not be found.`);
    });
    return () => { active = false; };
  }, [id, label, type]);

  if (error) return <main className="detail-page"><div className="empty-state">{error}</div></main>;
  if (!item) return <main className="detail-page"><div className="empty-state">Loading {label.toLowerCase()} details...</div></main>;
  const organization = item.organization || {};
  const applicationUrl = safeApplicationUrl(item.applicationUrl);

  return (
    <main className="detail-page">
      <Link className="back-link" to={`/${type}`}>← Back to {type}</Link>
      <div className="detail-layout">
        <article className="detail-main">
          <div className="detail-heading">
            <div className="company-logo large">{organization.name?.charAt(0) || 'H'}</div>
            <div><p className="detail-category">{label}</p><h1>{item.title}</h1><p>{organization.name} · {item.location}</p></div>
          </div>
          <section><h2>About this opportunity</h2><p>{item.description}</p></section>
          {item.responsibilities?.length > 0 && <section><h2>What you will do</h2><ul>{item.responsibilities.map((line) => <li key={line}>{line}</li>)}</ul></section>}
          {item.qualifications?.length > 0 && <section><h2>What you bring</h2><ul>{item.qualifications.map((line) => <li key={line}>{line}</li>)}</ul></section>}
          <section className="organization-details">
            <h2>About the organization</h2><p>{organization.description}</p>
            {organization._id && <Link className="card-link" to={`/ngos/${organization._id}`}>View NGO profile →</Link>}
          </section>
        </article>
        <aside className="apply-card">
          <h2>Opportunity overview</h2>
          <dl>
            <div><dt>Duration</dt><dd>{item.durationMonths} months</dd></div>
            <div><dt>Stipend</dt><dd>{item.stipendAmount ? `${item.stipendCurrency} ${item.stipendAmount.toLocaleString()}/mo` : 'Unpaid'}</dd></div>
            {type === 'internships' && <div><dt>Academic credit</dt><dd>{item.creditAvailable ? 'Available' : 'Not available'}</dd></div>}
            {item.deadline && <div><dt>Deadline</dt><dd>{new Date(item.deadline).toLocaleDateString()}</dd></div>}
          </dl>
          <div className="sdg-tags">{item.sdgCategories?.map((sdg) => <span key={sdg._id}>SDG {sdg.sdgNumber}: {sdg.name}</span>)}</div>
          {applicationUrl
            ? <a className="apply-button" href={applicationUrl} target={applicationUrl.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">Apply Now</a>
            : <button className="apply-button" type="button" disabled title="Application link not provided">Applications unavailable</button>}
        </aside>
      </div>
    </main>
  );
}
