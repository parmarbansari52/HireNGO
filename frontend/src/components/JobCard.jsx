import { Link } from 'react-router-dom';

export default function JobCard({ job }) {
  const organization = job.organizationId?.name || job.organization || 'Organization';
  const jobType = job.jobType?.name || job.employmentType;

  return (
    <article className="job-card">
      <div className="company-logo" style={{ background: job.logoColor || '#e8f4ef' }}>
        {job.organizationId?.logoUrl
          ? <img src={job.organizationId.logoUrl} alt="" />
          : organization.charAt(0)}
      </div>
      <div className="job-content">
        <div className="job-title-row">
          <div>
            <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3>
            <p className="organization">{organization}</p>
          </div>
          {job.featured && <span className="featured">Featured</span>}
        </div>
        <div className="job-meta">
          <span>{job.city || job.location}</span>
          <span>{jobType}</span>
          {job.salary && <span>{job.salary}</span>}
        </div>
        <p className="job-summary">{job.summary}</p>
        <div className="job-footer">
          <span className="category">{job.causes?.map((cause) => cause.name).join(', ') || job.category}</span>
          <span>{job.postedLabel || 'Recently posted'}</span>
        </div>
        {job.sdgCategories?.length > 0 && (
          <div className="sdg-tags">
            {job.sdgCategories.map((sdg) => <span key={sdg._id}>SDG {sdg.sdgNumber}: {sdg.name}</span>)}
          </div>
        )}
      </div>
      <button className="save-button" type="button" aria-label={`Save ${job.title}`}>♡</button>
    </article>
  );
}
