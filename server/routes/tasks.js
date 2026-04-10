const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// Get all tasks
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT t.*, v.name as volunteer_name, v.email as volunteer_email, v.avatar as volunteer_avatar,
             v.skills as volunteer_skills, a.name as admin_name
      FROM tasks t
      LEFT JOIN volunteers v ON t.assigned_to = v.id
      LEFT JOIN admins a ON t.assigned_by = a.id
      ORDER BY t.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get tasks for a specific volunteer
router.get('/volunteer/:volunteerId', authMiddleware, async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT t.*, a.name as admin_name
      FROM tasks t
      LEFT JOIN admins a ON t.assigned_by = a.id
      WHERE t.assigned_to = ?
      ORDER BY 
        FIELD(t.priority, 'urgent','high','medium','low'),
        FIELD(t.status, 'in_progress','pending','completed','cancelled'),
        t.created_at DESC
    `, [req.params.volunteerId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Create task
router.post('/', authMiddleware, async (req, res) => {
  const { title, description, category, required_skill, priority, assigned_to, due_date } = req.body;
  if (!title || !assigned_to)
    return res.status(400).json({ message: 'Title and assigned volunteer are required.' });

  try {
    const [result] = await db.execute(
      'INSERT INTO tasks (title, description, category, required_skill, priority, assigned_to, assigned_by, due_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description || null, category || null, required_skill || null, priority || 'medium', assigned_to, req.user.id, due_date || null]
    );

    const [task] = await db.execute(`
      SELECT t.*, v.name as volunteer_name, v.avatar as volunteer_avatar, v.skills as volunteer_skills
      FROM tasks t LEFT JOIN volunteers v ON t.assigned_to = v.id
      WHERE t.id = ?
    `, [result.insertId]);

    res.status(201).json(task[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// Update task
router.put('/:id', authMiddleware, async (req, res) => {
  const { title, description, category, required_skill, priority, status, assigned_to, due_date } = req.body;
  try {
    await db.execute(
      'UPDATE tasks SET title=?, description=?, category=?, required_skill=?, priority=?, status=?, assigned_to=?, due_date=?, updated_at=NOW() WHERE id=?',
      [title, description || null, category || null, required_skill || null, priority, status, assigned_to, due_date || null, req.params.id]
    );
    res.json({ message: 'Task updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Update task status only
router.patch('/:id/status', authMiddleware, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ message: 'Invalid status.' });

  try {
    await db.execute('UPDATE tasks SET status=?, updated_at=NOW() WHERE id=?', [status, req.params.id]);
    res.json({ message: 'Task status updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Delete task
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.execute('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Dashboard stats
router.get('/stats/dashboard', authMiddleware, async (req, res) => {
  try {
    const [taskStats] = await db.execute(`
      SELECT 
        COUNT(*) as total_tasks,
        SUM(status = 'completed') as completed,
        SUM(status = 'in_progress') as in_progress,
        SUM(status = 'pending') as pending,
        SUM(status = 'cancelled') as cancelled,
        SUM(priority = 'urgent') as urgent_tasks
      FROM tasks
    `);
    const [volunteerStats] = await db.execute(`
      SELECT COUNT(*) as total_volunteers, SUM(status = 'active') as active_volunteers FROM volunteers
    `);
    res.json({ ...taskStats[0], ...volunteerStats[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
