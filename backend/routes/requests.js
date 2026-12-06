const express = require('express');
const db = require('../db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Student: submit a request
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    await db.query(
      'INSERT INTO requests (user_id, title, description) VALUES (?, ?, ?)',
      [req.user.id, title, description || null]
    );
    res.status(201).json({ message: 'Request submitted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student: my requests
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, title, description, status,
              DATE_FORMAT(created_at, '%Y-%m-%d') AS created_at
       FROM requests WHERE user_id = ? ORDER BY id DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: all requests
router.get('/admin/all', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT q.id, q.title, q.description, q.status,
              DATE_FORMAT(q.created_at, '%Y-%m-%d') AS created_at,
              u.name AS student, u.student_id
       FROM requests q JOIN users u ON q.user_id = u.id
       ORDER BY (q.status = 'resolved') ASC, q.id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: change status
router.patch('/admin/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'in_progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    await db.query('UPDATE requests SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;