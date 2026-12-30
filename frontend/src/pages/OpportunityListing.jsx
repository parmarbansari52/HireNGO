import { useEffect, useState } from 'react';
import OpportunityCard from '../components/OpportunityCard';
import Pagination from '../components/Pagination';
import { fetchOpportunities, fetchOpportunityFilters } from '../services/publicService';

export default function OpportunityListing({ type, title, description, internship = false }) {
  const [filters, setFilters] = useState({ keyword: '', location: '', credit: '', minStipend: '', maxStipend: '', minDuration: '', maxDuration: '', sdg: '' });
  const [options, setOptions] = useState({ sdgs: [], locations: [] });
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOpportunityFilters(type).then(setOptions).catch(() => setError('Could not load filter options.'));
  }, [type]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const result = await fetchOpportunities(type, { ...filters, page, limit: 6 });
        if (active) {
          setItems(result.items);
          setTotal(result.total);
          setPages(result.pages);
        }
      } catch {
        if (active) setError('Could not load opportunities. Try again shortly.');
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [type, filters, page]);

  const changeFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const clearFilters = () => {
    setFilters({ keyword: '', location: '', credit: '', minStipend: '', maxStipend: '', minDuration: '', maxDuration: '', sdg: '' });
    setPage(1);
  };

  return (
    <main className="public-page">
      <section className="public-hero">
        <p className="eyebrow">Make your work matter</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <label className="public-search">
          <span aria-hidden="true">⌕</span>
          <input value={filters.keyword} onChange={(event) => changeFilter('keyword', event.target.value)} placeholder={`Search ${title.toLowerCase()}`} />
        </label>
      </section>
      <div className="public-layout">
        <aside className="filters public-filters">
          <div className="filter-heading"><h2>Refine results</h2><button type="button" onClick={clearFilters}>Clear</button></div>
          <label className="public-field">
            Location
            <input list={`${type}-locations`} value={filters.location} onChange={(event) => changeFilter('location', event.target.value)} placeholder="Any location" />
            <datalist id={`${type}-locations`}>{options.locations.map((location) => <option value={location} key={location} />)}</datalist>
          </label>
          {internship && (
            <label className="public-field">Academic credit
              <select value={filters.credit} onChange={(event) => changeFilter('credit', event.target.value)}>
                <option value="">Any</option><option value="true">Credit available</option><option value="false">No credit</option>
              </select>
            </label>
          )}
          <div className="filter-group">
            <p className="public-field-title">Monthly stipend (USD)</p>
            <div className="range-fields">
              <input aria-label="Minimum stipend" type="number" min="0" placeholder="Min" value={filters.minStipend} onChange={(event) => changeFilter('minStipend', event.target.value)} />
              <input aria-label="Maximum stipend" type="number" min="0" placeholder="Max" value={filters.maxStipend} onChange={(event) => changeFilter('maxStipend', event.target.value)} />
            </div>
          </div>
          <div className="filter-group">
            <p className="public-field-title">Duration (months)</p>
            <div className="range-fields">
              <input aria-label="Minimum duration in months" type="number" min="1" placeholder="Min" value={filters.minDuration} onChange={(event) => changeFilter('minDuration', event.target.value)} />
              <input aria-label="Maximum duration in months" type="number" min="1" placeholder="Max" value={filters.maxDuration} onChange={(event) => changeFilter('maxDuration', event.target.value)} />
            </div>
          </div>
          <label className="public-field">SDG focus
            <select value={filters.sdg} onChange={(event) => changeFilter('sdg', event.target.value)}>
              <option value="">All goals</option>
              {options.sdgs.map((sdg) => <option key={sdg._id} value={sdg.sdgNumber}>SDG {sdg.sdgNumber}: {sdg.name}</option>)}
            </select>
          </label>
        </aside>
        <section className="public-results">
          <div className="results-header"><p>{loading ? 'Loading...' : `${total} ${total === 1 ? 'opportunity' : 'opportunities'} found`}</p></div>
          {error && <div className="empty-state">{error}</div>}
          {loading && <div className="empty-state">Finding opportunities...</div>}
          {!loading && !error && items.map((item) => <OpportunityCard item={item} type={type} key={item._id} />)}
          {!loading && !error && !items.length && <div className="empty-state"><h2>No matches yet</h2><p>Adjust your filters or check back later for new opportunities.</p></div>}
          <Pagination page={page} totalPages={pages} onPageChange={setPage} />
        </section>
      </div>
    </main>
  );
}
