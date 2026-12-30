import { Link } from 'react-router-dom';

export default function OpportunityCard({ item, type }) {
  const organization = item.organization || {};
  const amount = Number(item.stipendAmount || 0);
  const stipend = amount > 0
    ? `${item.stipendCurrency || 'USD'} ${amount.toLocaleString()} / month`
    : 'Unpaid';

  return (
    <article className="public-card">
      <div className="public-card-top">
        <div className="company-logo">{organization.name?.charAt(0) || 'H'}</div>
        <div className="public-card-title">
          <h2><Link to={`/${type}/${item._id}`}>{item.title}</Link></h2>
          <Link className="organization" to={`/ngos/${organization._id}`}>{organization.name || 'Organization'}</Link>
        </div>
      </div>
      <p className="public-card-summary">{item.summary}</p>
      <div className="public-meta">
        <span>{item.location}</span>
        <span>{item.durationMonths} months</span>
        <span>{stipend}</span>
        {type === 'internships' && <span>{item.creditAvailable ? 'Academic credit' : 'No academic credit'}</span>}
      </div>
      <div className="sdg-tags">
        {(item.sdgCategories || []).map((sdg) => (
          <span key={sdg._id}>SDG {sdg.sdgNumber}: {sdg.name}</span>
        ))}
      </div>
      <Link className="card-link" to={`/${type}/${item._id}`}>View details <span aria-hidden="true">→</span></Link>
    </article>
  );
}
