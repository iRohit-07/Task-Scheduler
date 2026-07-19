const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

const formatTask = (t) => ({
  _id: t.id,
  user: t.user_id,
  title: t.title,
  description: t.description || '',
  dueDate: t.due_date,
  priority: t.priority,
  category: t.category,
  isCompleted: t.is_completed === 1,
  completedAt: t.completed_at || null,
  reminderSent: t.reminder_sent === 1,
  createdAt: t.created_at,
  updatedAt: t.updated_at,
});

// @route   GET /api/tasks/stats
router.get('/stats', (req, res) => {
  try {
    const uid = req.user.id;
    const now = new Date().toISOString();
    const in7days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const total = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE user_id = ?').get(uid).c;
    const completed = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND is_completed = 1').get(uid).c;
    const pending = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND is_completed = 0 AND due_date >= ?').get(uid, now).c;
    const overdue = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND is_completed = 0 AND due_date < ?').get(uid, now).c;
    const upcoming = db.prepare('SELECT * FROM tasks WHERE user_id = ? AND is_completed = 0 AND due_date >= ? AND due_date <= ? ORDER BY due_date ASC LIMIT 5').all(uid, now, in7days);

    res.json({ total, completed, pending, overdue, upcoming: upcoming.map(formatTask) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// @route   GET /api/tasks
router.get('/', (req, res) => {
  try {
    const uid = req.user.id;
    const { category, priority, status, search, sort } = req.query;
    const now = new Date().toISOString();

    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [uid];

    if (category && category !== 'all') { query += ' AND category = ?'; params.push(category); }
    if (priority && priority !== 'all') { query += ' AND priority = ?'; params.push(priority); }
    if (status === 'completed') { query += ' AND is_completed = 1'; }
    else if (status === 'pending') { query += ' AND is_completed = 0 AND due_date >= ?'; params.push(now); }
    else if (status === 'overdue') { query += ' AND is_completed = 0 AND due_date < ?'; params.push(now); }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const orderMap = {
      dueDate: 'due_date ASC',
      newest: 'created_at DESC',
      oldest: 'created_at ASC',
      priority: "CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END ASC",
    };
    query += ` ORDER BY ${orderMap[sort] || 'due_date ASC'}`;

    const tasks = db.prepare(query).all(...params);
    res.json({ tasks: tasks.map(formatTask) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

// @route   POST /api/tasks
router.post('/', (req, res) => {
  try {
    const { title, description, dueDate, priority, category, tags } = req.body;

    if (!title || !dueDate)
      return res.status(400).json({ message: 'Title and due date are required' });

    const id = uuidv4();
    db.prepare(`
      INSERT INTO tasks (id, user_id, title, description, due_date, priority, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, title.trim(), description || '', new Date(dueDate).toISOString(), priority || 'medium', category || 'personal');

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    res.status(201).json({ task: formatTask(task) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create task' });
  }
});

// @route   PUT /api/tasks/:id
router.put('/:id', (req, res) => {
  try {
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const { title, description, dueDate, priority, category, isCompleted } = req.body;
    const updates = ["updated_at = datetime('now')"];
    const params = [];

    if (title !== undefined) { updates.push('title = ?'); params.push(title.trim()); }
    if (description !== undefined) { updates.push('description = ?'); params.push(description); }
    if (dueDate !== undefined) {
      updates.push('due_date = ?');
      params.push(new Date(dueDate).toISOString());
      updates.push('reminder_sent = 0');
    }
    if (priority !== undefined) { updates.push('priority = ?'); params.push(priority); }
    if (category !== undefined) { updates.push('category = ?'); params.push(category); }
    if (isCompleted !== undefined) {
      updates.push('is_completed = ?');
      params.push(isCompleted ? 1 : 0);
      updates.push('completed_at = ?');
      params.push(isCompleted ? new Date().toISOString() : null);
    }

    params.push(req.params.id, req.user.id);
    db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...params);

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    res.json({ task: formatTask(updated) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update task' });
  }
});

// @route   DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
});

// @route   PATCH /api/tasks/:id/toggle
router.patch('/:id/toggle', (req, res) => {
  try {
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const newCompleted = task.is_completed === 1 ? 0 : 1;
    const completedAt = newCompleted === 1 ? new Date().toISOString() : null;

    db.prepare(`
      UPDATE tasks SET is_completed = ?, completed_at = ?, updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(newCompleted, completedAt, req.params.id, req.user.id);

    const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
    res.json({ task: formatTask(updated) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle task' });
  }
});

module.exports = router;
