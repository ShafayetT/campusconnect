const express = require('express');
const db = require('../db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// All bookings (pending first)
router.get('/bookings', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.id, u.name AS student, u.student_id, r.name AS resource,
              DATE_FORMAT(b.booking_date, '%Y-%m-%d') AS booking_date,
              TIME_FORMAT(b.start_time, '%H:%i') AS start_time,
              TIME_FORMAT(b.end_time, '%H:%i') AS end_time,
              b.status
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN resources r ON b.resource_id = r.id
       ORDER BY (b.status = 'pending') DESC, b.booking_date DESC, b.start_time DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve or reject a pending booking
router.patch('/bookings/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const [result] = await db.query(
      "UPDATE bookings SET status = ? WHERE id = ? AND status = 'pending'",
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ error: 'Only pending bookings can be updated' });
    }
    res.json({ message: `Booking ${status}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;