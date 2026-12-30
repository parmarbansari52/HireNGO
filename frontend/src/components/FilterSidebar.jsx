export default function FilterSidebar({ filters, options, onChange }) {
  const toggleArrayValue = (key, value) => {
    const current = filters[key] || [];
    onChange({
      ...filters,
      [key]: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    });
  };

  return (
    <aside className="filters">
      <div className="filter-heading">
        <h2>Filters</h2>
        <button type="button" onClick={() => onChange({ keyword: '', city: '', cause: [], jobType: [], sdg: [] })}>
          Clear all
        </button>
      </div>

      <div className="filter-group">
        <label htmlFor="city">City</label>
        <input
          id="city"
          list="job-cities"
          value={filters.city}
          onChange={(event) => onChange({ ...filters, city: event.target.value })}
          placeholder="Search by city"
        />
        <datalist id="job-cities">
          {options.cities.map((city) => <option value={city} key={city} />)}
        </datalist>
      </div>

      <fieldset className="filter-group">
        <legend>Cause</legend>
        {options.causes.map((cause) => (
          <label className="check-row" key={cause._id}>
            <input
              type="checkbox"
              checked={filters.cause.includes(cause._id)}
              onChange={() => toggleArrayValue('cause', cause._id)}
            />
            <span>{cause.name}</span>
          </label>
        ))}
        {options.causes.length === 0 && <p className="filter-hint">Causes will appear when available.</p>}
      </fieldset>

      <fieldset className="filter-group">
        <legend>Job Type</legend>
        {options.jobTypes.map((jobType) => (
          <label className="check-row" key={jobType._id}>
            <input
              type="checkbox"
              checked={filters.jobType.includes(jobType._id)}
              onChange={() => toggleArrayValue('jobType', jobType._id)}
            />
            <span>{jobType.name}</span>
          </label>
        ))}
        {options.jobTypes.length === 0 && <p className="filter-hint">Job types will appear when available.</p>}
      </fieldset>

      <fieldset className="filter-group">
        <legend>SDG focus</legend>
        {(options.sdgs || []).map((sdg) => (
          <label className="check-row" key={sdg._id}>
            <input
              type="checkbox"
              checked={filters.sdg.includes(String(sdg.sdgNumber))}
              onChange={() => toggleArrayValue('sdg', String(sdg.sdgNumber))}
            />
            <span>{`SDG ${sdg.sdgNumber}: ${sdg.name}`}</span>
          </label>
        ))}
        {!options.sdgs?.length && <p className="filter-hint">SDG goals will appear when available.</p>}
      </fieldset>
    </aside>
  );
}
