import { useState } from 'react';

const STATUS_BADGE = {
  none:     { label: 'No site',      className: 'badge-accent' },
  social:   { label: 'Social only',  className: 'badge-yellow' },
  has_site: { label: 'Has site',     className: 'badge-muted' },
};

export default function ResultCard({ result, onSave }) {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (saved || saving) return;
    setSaving(true);
    try {
      await onSave(result);
      setSaved(true);
    } catch (err) {
      if (err.message === 'already_saved') setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  const badge = STATUS_BADGE[result.websiteStatus] ?? STATUS_BADGE.none;

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-name">{result.name}</div>
        <span className={`badge ${badge.className}`}>{badge.label}</span>
      </div>

      <div className="card-body">
        {result.address && (
          <div className="card-detail">
            <span className="card-detail-icon">📍</span>
            <span>{result.address}</span>
          </div>
        )}
        <div className="card-detail">
          <span className="card-detail-icon">📞</span>
          {result.phone
            ? <span>{result.phone}</span>
            : <span style={{ color: 'var(--text-muted)' }}>No phone listed</span>
          }
        </div>
        {result.websiteUri && (
          <div className="card-detail">
            <span className="card-detail-icon">🔗</span>
            <a
              href={result.websiteUri}
              target="_blank"
              rel="noopener noreferrer"
              className="card-link"
            >
              {new URL(result.websiteUri).hostname.replace(/^www\./, '')}
            </a>
          </div>
        )}
      </div>

      <div className="card-footer">
        {result.rating != null ? (
          <span className="rating">
            ★ {result.rating.toFixed(1)}
            <span className="rating-count">({result.userRatingsTotal?.toLocaleString() ?? 0})</span>
          </span>
        ) : (
          <span className="no-rating">No rating</span>
        )}
        <button
          className={`btn btn-save btn-sm${saved ? ' saved' : ''}`}
          onClick={handleSave}
          disabled={saved || saving}
        >
          {saved ? '✓ Saved' : saving ? 'Saving…' : '+ Save Lead'}
        </button>
      </div>
    </div>
  );
}
