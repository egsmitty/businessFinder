import { useState } from 'react';

export default function SearchForm({ onSearch, loading }) {
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [radius, setRadius] = useState('10');

  function handleSubmit(e) {
    e.preventDefault();
    if (!location.trim() || !category.trim()) return;
    onSearch({ location: location.trim(), category: category.trim(), radius });
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Location</label>
          <input
            className="form-input"
            type="text"
            placeholder="Chicago, IL"
            value={location}
            onChange={e => setLocation(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <input
            className="form-input"
            type="text"
            placeholder="restaurants, salons, contractors..."
            value={category}
            onChange={e => setCategory(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Radius (miles)</label>
          <input
            className="form-input"
            type="number"
            min="1"
            max="50"
            value={radius}
            onChange={e => setRadius(e.target.value)}
          />
        </div>
        <button className="btn btn-search" type="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>
    </form>
  );
}
