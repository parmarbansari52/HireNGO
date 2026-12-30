import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchJob } from '../services/jobService';

function safeWebUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export default function JobDetails() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  useEffect(() => {
    setJob(null);
    setError('');
    fetchJob(id).then(setJob).catch(() => setError('This job could not be found.'));
  }, [id]);

  if (error) return <main className="detail-page"><div className="empty-state">{error}</div></main>;
  if (!job) return <main className="detail-page"><div className="empty-state">Loading job details...</div></main>;

  const organization = job.organizationId || {};
  const organizationName = organization.name || job.organization || 'Organization';
  const applicationUrl = safeWebUrl(job.applicationUrl);
  const contactEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(organization.contactEmail || '')
    ? organization.contactEmail
    : '';
  const applyHref = applicationUrl || (contactEmail
    ? `mailto:${contactEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}`
    : '');
  const organizationWebsite = safeWebUrl(organization.website);

  const shareJob = async () => {
    const shareData = { title: job.title, text: `${job.title} at ${organizationName}`, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        setShareMessage('Job link copied.');
      } else {
        setShareMessage('Sharing is not supported in this browser.');
      }
    } catch (shareError) {
      if (shareError.name !== 'AbortError') setShareMessage('Could not share this job.');
    }
  };

  return (
    <main className="detail-page">
      <Link className="back-link" to="/">← Back to jobs</Link>
      <div className="detail-layout">
        <article className="detail-main">
          <div className="detail-heading">
            <div className="company-logo large" style={{ background: job.logoColor || '#e8f4ef' }}>
              {organization.logoUrl
                ? <img src={organization.logoUrl} alt="" />
                : organizationName.charAt(0)}
            </div>
            <div>
              <p className="detail-category">{job.causes?.map((cause) => cause.name).join(', ') || job.category}</p>
              <h1>{job.title}</h1>
              <p>{organizationName} · {job.city || job.location}</p>
            </div>
          </div>
          <section>
            <h2>About the role</h2>
            <p>{job.description}</p>
          </section>
          <section>
            <h2>Responsibilities</h2>
            <ul>{(job.responsibilities || []).map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h2>Qualifications</h2>
            <ul>{(job.qualifications || []).map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          {job.sdgCategories?.length > 0 && (
            <section>
              <h2>Related Sustainable Development Goals</h2>
              <div className="sdg-tags">{job.sdgCategories.map((sdg) => <span key={sdg._id}>SDG {sdg.sdgNumber}: {sdg.name}</span>)}</div>
            </section>
          )}
          <section className="organization-details">
            <h2>About {organizationName}</h2>
            <p>{organization.description || 'Organization information has not been provided.'}</p>
            {organization.location && <p><strong>Location:</strong> {organization.location}</p>}
            {organizationWebsite && (
              <p><a href={organizationWebsite} target="_blank" rel="noreferrer">Visit organization website ↗</a></p>
            )}
          </section>
        </article>
        <aside className="apply-card">
          <button className="share-button" type="button" onClick={shareJob}>Share job</button>
          {shareMessage && <p className="share-message" role="status">{shareMessage}</p>}
          <h2>Job overview</h2>
          <dl>
            <div><dt>Job type</dt><dd>{job.jobType?.name || job.employmentType}</dd></div>
            <div><dt>Experience</dt><dd>{job.experience}</dd></div>
            {job.salary && <div><dt>Salary</dt><dd>{job.salary}</dd></div>}
            <div><dt>Location</dt><dd>{job.city || job.location}</dd></div>
          </dl>
          {applyHref
            ? <a className="apply-button" href={applyHref} target={applyHref.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">Apply Now</a>
            : <button className="apply-button" type="button" disabled title="The organization has not provided an application link">Apply Now</button>}
        </aside>
      </div>
    </main>
  );
}
