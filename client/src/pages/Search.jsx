import { useState } from 'react';
import SearchForm from '../components/SearchForm';
import ResultCard from '../components/ResultCard';
import CategoryPicker from '../components/CategoryPicker';

const TIER_FILTERS = [
  { key: 'none',     label: 'No site',     badgeClass: 'badge-accent' },
  { key: 'social',   label: 'Social only', badgeClass: 'badge-yellow' },
  { key: 'has_site', label: 'Has site',    badgeClass: 'badge-muted'  },
];

export default function Search() {
  const [category, setCategory] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [showPicker, setShowPicker] = useState(true);
  // default: show no-site and social-only leads
  const [activeTiers, setActiveTiers] = useState(['none', 'social']);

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
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleTier(key) {
    setActiveTiers(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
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

  const filtered = results ? results.filter(r => activeTiers.includes(r.websiteStatus)) : [];

  const counts = results
    ? { none: 0, social: 0, has_site: 0, ...Object.fromEntries(
        ['none','social','has_site'].map(k => [k, results.filter(r => r.websiteStatus === k).length])
      )}
    : null;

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
          <div className="tier-filter-bar">
            <span className="tier-filter-label">Show:</span>
            {TIER_FILTERS.map(({ key, label, badgeClass }) => (
              <button
                key={key}
                type="button"
                className={`tier-btn${activeTiers.includes(key) ? ' active' : ''} ${badgeClass}`}
                onClick={() => toggleTier(key)}
              >
                {label}
                {counts && <span className="tier-count">{counts[key]}</span>}
              </button>
            ))}
            <span className="results-summary">
              Showing {filtered.length} of {results.length}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="state-box">
              <div className="state-icon">🔍</div>
              <h3>No results match the selected filters</h3>
              <p>Try enabling more tiers above, or search a different area.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {filtered.map(r => (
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
