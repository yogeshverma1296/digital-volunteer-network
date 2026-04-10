const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// Get all volunteers
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, email, phone, skills, location, bio, availability, experience, status, avatar, created_at FROM volunteers ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get single volunteer
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, email, phone, skills, location, bio, availability, experience, status, avatar, created_at FROM volunteers WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Volunteer not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Update volunteer status
router.patch('/:id/status', authMiddleware, async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive', 'pending'].includes(status))
    return res.status(400).json({ message: 'Invalid status.' });

  try {
    await db.execute('UPDATE volunteers SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Delete volunteer
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM volunteers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Volunteer deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get volunteer task stats
router.get('/:id/stats', authMiddleware, async (req, res) => {
  try {
    const [stats] = await db.execute(
      `SELECT 
        COUNT(*) as total,
        SUM(status = 'completed') as completed,
        SUM(status = 'in_progress') as in_progress,
        SUM(status = 'pending') as pending
       FROM tasks WHERE assigned_to = ?`,
      [req.params.id]
    );
    res.json(stats[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
