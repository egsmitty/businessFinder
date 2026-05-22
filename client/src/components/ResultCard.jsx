import { useState } from 'react';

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

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-name">{result.name}</div>
        <span className="badge badge-accent">No site</span>
      </div>

      <div className="card-body">
        {result.address && (
          <div className="card-detail">
            <span className="card-detail-icon">📍</span>
            <span>{result.address}</span>
          </div>
        )}
        {result.phone && (
          <div className="card-detail">
            <span className="card-detail-icon">📞</span>
            <span>{result.phone}</span>
          </div>
        )}
        {!result.phone && (
          <div className="card-detail">
            <span className="card-detail-icon">📞</span>
            <span style={{ color: 'var(--text-muted)' }}>No phone listed</span>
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
