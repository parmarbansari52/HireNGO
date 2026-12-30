import { useEffect, useMemo, useState } from 'react';
import FilterSidebar from '../components/FilterSidebar';
import JobCard from '../components/JobCard';
import Pagination from '../components/Pagination';
import { fetchJobFilters, fetchJobs } from '../services/jobService';

const initialFilters = {
  keyword: '',
  city: '',
  cause: [],
  jobType: [],
  sdg: []
};

export default function JobListing() {
  const [filters, setFilters] = useState(initialFilters);
  const [filterOptions, setFilterOptions] = useState({ causes: [], jobTypes: [], cities: [], sdgs: [] });
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    fetchJobFilters()
      .then(setFilterOptions)
      .catch(() => setFilterError('Job filters could not be loaded.'));
  }, []);

  useEffect(() => {
    const loadJobs = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await fetchJobs({
          keyword: filters.keyword,
          city: filters.city,
          cause: filters.cause.join(','),
          jobType: filters.jobType.join(','),
          sdg: filters.sdg.join(','),
          sort,
          page,
          limit: 5
        });
        setJobs(result.jobs);
        setTotal(result.total);
        setTotalPages(result.pages);
      } catch (requestError) {
        setError('We could not load jobs. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(loadJobs, 250);
    return () => clearTimeout(timer);
  }, [filters, page, sort]);

  const resultLabel = useMemo(() => {
    if (loading) return 'Searching jobs...';
    return `${total} job${total === 1 ? '' : 's'} found`;
  }, [loading, total]);

  const updateFilters = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  };

  return (
    <main className="listing-page">
      <section className="hero">
        <div>
          <p className="eyebrow">Build a better world</p>
          <h1>Find your next <span>meaningful</span> role</h1>
        </div>
        <div className="search-bar">
          <span className="search-icon">⌕</span>
          <input
            aria-label="Search jobs"
            value={filters.keyword}
            onChange={(event) => updateFilters({ ...filters, keyword: event.target.value })}
            placeholder="Job title, keyword, or organization"
          />
          <button type="button" onClick={() => setPage(1)}>Search Jobs</button>
        </div>
      </section>

      <section className="listing-layout">
        <FilterSidebar filters={filters} options={filterOptions} onChange={updateFilters} />
        <div className="results">
          {filterError && <p className="filter-error" role="status">{filterError}</p>}
          <div className="results-header">
            <p>{resultLabel}</p>
            <label>
              Sort by:
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">Newest</option>
                <option value="featured">Featured</option>
                <option value="title">Job title</option>
              </select>
            </label>
          </div>

          {error && <div className="empty-state">{error}</div>}
          {loading && <div className="empty-state">Loading opportunities...</div>}
          {!loading && !error && jobs.map((job) => <JobCard key={job._id} job={job} />)}
          {!loading && !error && jobs.length === 0 && (
            <div className="empty-state">
              <h3>No jobs match these filters</h3>
              <p>Try clearing a filter or searching a broader location.</p>
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </section>
    </main>
  );
}
