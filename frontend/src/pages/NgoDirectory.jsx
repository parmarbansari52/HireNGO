import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Pagination from '../components/Pagination';
import { fetchOrganizationFilters, fetchOrganizations } from '../services/publicService';

export default function NgoDirectory() {
  const [filters, setFilters] = useState({ search: '', location: '', sdg: '' });
  const [options, setOptions] = useState({ sdgs: [], locations: [] });
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrganizationFilters().then(setOptions).catch(() => setError('Could not load directory filters.'));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const result = await fetchOrganizations({ ...filters, page, limit: 9 });
        if (active) {
          setItems(result.items);
          setTotal(result.total);
          setPages(result.pages);
        }
      } catch {
        if (active) setError('Could not load NGOs. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => { active = false; clearTimeout(timer); };
  }, [filters, page]);

  const update = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  return (
    <main className="public-page">
      <section className="public-hero">
        <p className="eyebrow">Organizations creating change</p>
        <h1>Meet the NGOs behind the impact</h1>
        <p>Discover nonprofits, learn about their missions, and explore the causes they support.</p>
        <label className="public-search"><span aria-hidden="true">⌕</span><input value={filters.search} onChange={(event) => update('search', event.target.value)} placeholder="Search NGOs or missions" /></label>
      </section>
      <section className="directory-content">
        <div className="directory-filters">
          <label className="public-field">Location
            <input list="ngo-locations" value={filters.location} onChange={(event) => update('location', event.target.value)} placeholder="Any location" />
            <datalist id="ngo-locations">{options.locations.map((location) => <option value={location} key={location} />)}</datalist>
          </label>
          <label className="public-field">SDG focus
            <select value={filters.sdg} onChange={(event) => update('sdg', event.target.value)}>
              <option value="">All goals</option>
              {options.sdgs.map((sdg) => <option key={sdg._id} value={sdg.sdgNumber}>SDG {sdg.sdgNumber}: {sdg.name}</option>)}
            </select>
          </label>
        </div>
        <div className="results-header"><p>{loading ? 'Loading...' : `${total} organization${total === 1 ? '' : 's'}`}</p></div>
        {error && <div className="empty-state">{error}</div>}
        {loading && <div className="empty-state">Loading organizations...</div>}
        {!loading && !error && items.length > 0 && (
          <div className="ngo-grid">
            {items.map((ngo) => (
              <article className="ngo-card" key={ngo._id}>
                <div className="ngo-card-brand">
                  <div className="company-logo">{ngo.logoUrl ? <img src={ngo.logoUrl} alt="" /> : ngo.name.charAt(0)}</div>
                  <span>{ngo.organizationType || 'Nonprofit'}</span>
                </div>
                <h2>{ngo.name}</h2>
                <p className="ngo-location">{ngo.location || 'Location not provided'}</p>
                <p className="ngo-description">{ngo.description || 'This organization is working toward a more equitable and sustainable future.'}</p>
                <div className="sdg-tags">{(ngo.sdgCategories || []).slice(0, 3).map((sdg) => <span key={sdg._id}>SDG {sdg.sdgNumber}: {sdg.name}</span>)}</div>
                <Link className="card-link" to={`/ngos/${ngo._id}`}>Explore profile →</Link>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && items.length === 0 && <div className="empty-state"><h2>No NGOs match your search</h2><p>Try a different location or SDG goal.</p></div>}
        <Pagination page={page} totalPages={pages} onPageChange={setPage} />
      </section>
    </main>
  );
}
