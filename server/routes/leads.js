const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  const leads = db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all();
  res.json(leads);
});

router.post('/', (req, res) => {
  const { placeId, name, address, phone, rating, userRatingsTotal } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  try {
    const stmt = db.prepare(`
      INSERT INTO leads (place_id, name, address, phone, rating, user_ratings_total)
      VALUES (@placeId, @name, @address, @phone, @rating, @userRatingsTotal)
    `);
    const result = stmt.run({ placeId, name, address, phone, rating, userRatingsTotal });
    const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(lead);
  } catch (err) {
    if (err.message.includes('UNIQUE constraint')) {
      return res.status(409).json({ error: 'Lead already saved' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', (req, res) => {
  const { contacted, notes } = req.body;
  const existing = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Lead not found' });

  const updated = db.prepare(`
    UPDATE leads
    SET contacted = COALESCE(@contacted, contacted),
        notes = COALESCE(@notes, notes)
    WHERE id = @id
  `).run({
    id: req.params.id,
    contacted: contacted !== undefined ? (contacted ? 1 : 0) : null,
    notes: notes !== undefined ? notes : null,
  });

  res.json(db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Lead not found' });
  res.json({ success: true });
});

router.get('/export', (req, res) => {
  const leads = db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all();

  const headers = ['ID', 'Name', 'Address', 'Phone', 'Rating', 'Total Ratings', 'Contacted', 'Notes', 'Saved At'];
  const rows = leads.map(l => [
    l.id,
    `"${(l.name || '').replace(/"/g, '""')}"`,
    `"${(l.address || '').replace(/"/g, '""')}"`,
    `"${(l.phone || '').replace(/"/g, '""')}"`,
    l.rating ?? '',
    l.user_ratings_total ?? '',
    l.contacted ? 'Yes' : 'No',
    `"${(l.notes || '').replace(/"/g, '""')}"`,
    l.created_at,
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
  res.send(csv);
});

module.exports = router;
