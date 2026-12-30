import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchOrganization } from '../services/publicService';

function safeUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export default function NgoProfile() {
  const { id } = useParams();
  const [ngo, setNgo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setNgo(null);
    setError('');
    fetchOrganization(id).then((result) => {
      if (active) setNgo(result);
    }).catch(() => {
      if (active) setError('This NGO profile could not be found.');
    });
    return () => { active = false; };
  }, [id]);

  if (error) return <main className="detail-page"><div className="empty-state">{error}</div></main>;
  if (!ngo) return <main className="detail-page"><div className="empty-state">Loading NGO profile...</div></main>;
  const website = safeUrl(ngo.website);

  return (
    <main className="detail-page ngo-profile-page">
      <Link className="back-link" to="/ngos">← NGO directory</Link>
      <section className="ngo-profile-hero">
        <div className="company-logo large">{ngo.logoUrl ? <img src={ngo.logoUrl} alt="" /> : ngo.name.charAt(0)}</div>
        <div>
          <p className="eyebrow">{ngo.organizationType || 'Nonprofit organization'}</p>
          <h1>{ngo.name}</h1>
          <p>{ngo.location || 'Location not provided'}</p>
          {website && <a className="card-link" href={website} target="_blank" rel="noreferrer">Visit website ↗</a>}
        </div>
      </section>
      <div className="ngo-profile-grid">
        <article className="detail-main">
          <section><h2>Our mission</h2><p>{ngo.description || 'Mission information has not been provided yet.'}</p></section>
          <section><h2>Causes</h2><div className="sdg-tags">{(ngo.causes || []).map((cause) => <span key={cause._id}>{cause.name}</span>)}{!ngo.causes?.length && <span>Cause information coming soon</span>}</div></section>
          <section><h2>United Nations Sustainable Development Goals</h2><div className="sdg-tags">{(ngo.sdgCategories || []).map((sdg) => <span key={sdg._id}>SDG {sdg.sdgNumber}: {sdg.name}</span>)}{!ngo.sdgCategories?.length && <span>SDG information coming soon</span>}</div></section>
        </article>
        <aside className="apply-card">
          <h2>Opportunities</h2>
          <dl>
            <div><dt>Jobs</dt><dd>{ngo.opportunities.jobs}</dd></div>
            <div><dt>Internships</dt><dd>{ngo.opportunities.internships}</dd></div>
            <div><dt>Fellowships</dt><dd>{ngo.opportunities.fellowships}</dd></div>
          </dl>
          {ngo.contactEmail && <a className="apply-button" href={`mailto:${ngo.contactEmail}`}>Contact NGO</a>}
        </aside>
      </div>
    </main>
  );
}
