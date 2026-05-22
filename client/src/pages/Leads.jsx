import { useState, useEffect } from 'react';
import LeadCard from '../components/LeadCard';

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLeads();
  }, []);

  async function fetchLeads() {
    try {
      const res = await fetch('/api/leads');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setLeads(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(id, changes) {
    const res = await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
    const updated = await res.json();
    if (!res.ok) return;
    setLeads(prev => prev.map(l => (l.id === id ? updated : l)));
  }

  async function handleDelete(id) {
    await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    setLeads(prev => prev.filter(l => l.id !== id));
  }

  function handleExport() {
    window.location.href = '/api/leads/export';
  }

  const filtered =
    filter === 'all'
      ? leads
      : filter === 'contacted'
      ? leads.filter(l => l.contacted)
      : leads.filter(l => !l.contacted);

  const contactedCount = leads.filter(l => l.contacted).length;

  return (
    <>
      <div className="leads-topbar">
        <div className="page-header" style={{ margin: 0 }}>
          <h1>Saved Leads</h1>
          <p style={{ marginTop: '0.2rem' }}>
            {leads.length} total · {contactedCount} contacted
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.25rem' }}>
            {['all', 'pending', 'contacted'].map(f => (
              <button
                key={f}
                className={`btn btn-ghost btn-sm${filter === f ? ' active-filter' : ''}`}
                style={filter === f ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : {}}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-sm" onClick={handleExport} disabled={leads.length === 0}>
            ↓ Export CSV
          </button>
        </div>
      </div>

      {error && <div className="error-banner">⚠ {error}</div>}

      {loading && (
        <div className="state-box">
          <div className="spinner" />
        </div>
      )}

      {!loading && leads.length === 0 && (
        <div className="state-box">
          <div className="state-icon">📋</div>
          <h3>No saved leads yet</h3>
          <p>Search for businesses and click "Save Lead" to track them here.</p>
        </div>
      )}

      {!loading && leads.length > 0 && filtered.length === 0 && (
        <div className="state-box">
          <div className="state-icon">🔎</div>
          <h3>No {filter} leads</h3>
          <p>Switch the filter to see other leads.</p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="cards-grid">
          {filtered.map(lead => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </>
  );
}
