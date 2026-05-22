import { useState } from 'react';

export default function LeadCard({ lead, onUpdate, onDelete }) {
  const [notes, setNotes] = useState(lead.notes || '');
  const [saving, setSaving] = useState(false);

  async function toggleContacted() {
    await onUpdate(lead.id, { contacted: !lead.contacted });
  }

  async function saveNotes() {
    if (notes === lead.notes) return;
    setSaving(true);
    await onUpdate(lead.id, { notes });
    setSaving(false);
  }

  const savedDate = new Date(lead.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <div className={`card lead-card${lead.contacted ? ' contacted' : ''}`}>
      <div className="card-header">
        <div className="card-name">{lead.name}</div>
        {lead.contacted && (
          <span className="contacted-badge">✓ Contacted</span>
        )}
      </div>

      <div className="card-body">
        {lead.address && (
          <div className="card-detail">
            <span className="card-detail-icon">📍</span>
            <span>{lead.address}</span>
          </div>
        )}
        {lead.phone && (
          <div className="card-detail">
            <span className="card-detail-icon">📞</span>
            <span>{lead.phone}</span>
          </div>
        )}
      </div>

      <textarea
        className="lead-notes"
        placeholder="Add notes about this lead…"
        value={notes}
        onChange={e => setNotes(e.target.value)}
        onBlur={saveNotes}
      />

      <div className="card-footer">
        <span className="lead-date">Saved {savedDate}</span>
        {lead.rating != null && (
          <span className="rating">★ {lead.rating.toFixed(1)}</span>
        )}
      </div>

      <div className="lead-actions">
        <button className="btn btn-ghost btn-sm" onClick={toggleContacted}>
          {lead.contacted ? '↩ Mark Uncontacted' : '✓ Mark Contacted'}
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(lead.id)}>
          Delete
        </button>
        {saving && <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Saving…</span>}
      </div>
    </div>
  );
}
