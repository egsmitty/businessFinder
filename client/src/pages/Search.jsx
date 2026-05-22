import { useState } from 'react';
import SearchForm from '../components/SearchForm';
import ResultCard from '../components/ResultCard';
import CategoryPicker from '../components/CategoryPicker';

export default function Search() {
  const [category, setCategory] = useState('');
  const [results, setResults] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [showPicker, setShowPicker] = useState(true);

  async function handleSearch({ location, category, radius }) {
    setLoading(true);
    setError('');
    setResults(null);
    setShowPicker(false);
    try {
      const params = new URLSearchParams({ location, category, radius });
      const res = await fetch(`/api/search?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      setResults(data.results);
      setMeta({ total: data.total, filtered: data.filtered });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleCategorySelect(cat) {
    setCategory(cat);
    setShowPicker(false);
  }

  async function handleSave(result) {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        placeId: result.placeId,
        name: result.name,
        address: result.address,
        phone: result.phone,
        rating: result.rating,
        userRatingsTotal: result.userRatingsTotal,
      }),
    });
    if (res.status === 409) {
      showToast('Already saved.');
      throw new Error('already_saved');
    }
    if (!res.ok) {
      const d = await res.json();
      throw new Error(d.error || 'Save failed');
    }
    showToast(`"${result.name}" saved to leads.`);
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  return (
    <>
      <div className="page-header">
        <h1>Find No-Website Businesses</h1>
        <p>Search for local businesses that haven't built a website yet — your best outreach targets.</p>
      </div>

      <SearchForm
        onSearch={handleSearch}
        loading={loading}
        category={category}
        setCategory={setCategory}
      />

      <div className="picker-toggle-row">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setShowPicker(v => !v)}
        >
          {showPicker ? '▲ Hide categories' : '▼ Browse categories'}
        </button>
        {category && (
          <span className="badge badge-accent">
            {category}
            <button
              type="button"
              className="badge-clear"
              onClick={() => { setCategory(''); setShowPicker(true); }}
              aria-label="Clear category"
            >×</button>
          </span>
        )}
      </div>

      {showPicker && (
        <CategoryPicker selected={category} onSelect={handleCategorySelect} />
      )}

      {error && <div className="error-banner">⚠ {error}</div>}

      {loading && (
        <div className="state-box">
          <div className="spinner" />
          <p>Searching and filtering results…</p>
        </div>
      )}

      {!loading && results !== null && (
        <>
          <div className="results-meta">
            <span>
              Showing <strong>{results.length}</strong> businesses without a website
              {meta && ` (out of ${meta.total} total results)`}
            </span>
            {results.length > 0 && (
              <span className="badge badge-accent">{results.length} leads</span>
            )}
          </div>

          {results.length === 0 ? (
            <div className="state-box">
              <div className="state-icon">🔍</div>
              <h3>No unwebsited businesses found</h3>
              <p>All results in this search have a website listed. Try a different category or area.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {results.map(r => (
                <ResultCard key={r.placeId} result={r} onSave={handleSave} />
              ))}
            </div>
          )}
        </>
      )}

      {!loading && results === null && !error && !showPicker && (
        <div className="state-box">
          <div className="state-icon">🏪</div>
          <h3>Ready to search</h3>
          <p>Enter a location and radius, then hit Search.</p>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
