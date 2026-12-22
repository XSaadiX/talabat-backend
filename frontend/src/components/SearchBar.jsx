// The filter values live in the Restaurants page, this component only shows and changes them
export default function SearchBar({ filters, onChange }) {
  function handleChange(e) {
    onChange({ ...filters, [e.target.name]: e.target.value });
  }

  return (
    <div className="row g-2 mb-4">
      <div className="col-12 col-md-6">
        <input
          type="text"
          name="search"
          className="form-control"
          placeholder="Search by restaurant name or cuisine"
          aria-label="Search by restaurant name or cuisine"
          value={filters.search}
          onChange={handleChange}
        />
      </div>
      <div className="col-6 col-md-3">
        <select name="maxFee" aria-label="Maximum delivery fee" className="form-select" value={filters.maxFee} onChange={handleChange}>
          <option value="">Any delivery fee</option>
          <option value="10">Up to 10 EGP</option>
          <option value="20">Up to 20 EGP</option>
          <option value="30">Up to 30 EGP</option>
        </select>
      </div>
      <div className="col-6 col-md-3">
        <select name="minRating" aria-label="Minimum rating" className="form-select" value={filters.minRating} onChange={handleChange}>
          <option value="">Any rating</option>
          <option value="3">3+ stars</option>
          <option value="4">4+ stars</option>
          <option value="4.5">4.5+ stars</option>
        </select>
      </div>
    </div>
  );
}
