const express = require('express');
const db = require('../db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/categories', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const { search, category } = req.query;
    let sql = `SELECT r.id, r.name, r.category_id, r.capacity, r.location, r.status, c.name AS category
               FROM resources r JOIN categories c ON r.category_id = c.id
               WHERE 1=1`;
    const params = [];
    if (search) {
      sql += ' AND r.name LIKE ?';
      params.push(`%${search}%`);
    }
    if (category) {
      sql += ' AND r.category_id = ?';
      params.push(category);
    }
    sql += ' ORDER BY r.name';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: add resource
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, category_id, capacity, location } = req.body;
    if (!name || !category_id) {
      return res.status(400).json({ error: 'Name and category are required' });
    }
    await db.query(
      'INSERT INTO resources (name, category_id, capacity, location) VALUES (?, ?, ?, ?)',
      [name, category_id, capacity || null, location || null]
    );
    res.status(201).json({ message: 'Resource added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: edit resource
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, category_id, capacity, location, status } = req.body;
    if (!name || !category_id) {
      return res.status(400).json({ error: 'Name and category are required' });
    }
    await db.query(
      'UPDATE resources SET name = ?, category_id = ?, capacity = ?, location = ?, status = ? WHERE id = ?',
      [name, category_id, capacity || null, location || null, status || 'available', req.params.id]
    );
    res.json({ message: 'Resource updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: delete resource
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM resources WHERE id = ?', [req.params.id]);
    res.json({ message: 'Resource deleted' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        error: 'This resource has bookings. Set its status to unavailable instead.',
      });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;