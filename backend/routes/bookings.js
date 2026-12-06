const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// Create a booking
router.post('/', verifyToken, async (req, res) => {
  try {
    const { resource_id, booking_date, start_time, end_time } = req.body;
    if (!resource_id || !booking_date || !start_time || !end_time) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (end_time <= start_time) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    const [resources] = await db.query('SELECT status FROM resources WHERE id = ?', [resource_id]);
    if (resources.length === 0) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    if (resources[0].status !== 'available') {
      return res.status(400).json({ error: 'This resource is not available' });
    }

    // Double booking check
    const [clash] = await db.query(
      `SELECT id FROM bookings
       WHERE resource_id = ? AND booking_date = ?
         AND status IN ('pending','approved')
         AND start_time < ? AND end_time > ?`,
      [resource_id, booking_date, end_time, start_time]
    );
    if (clash.length > 0) {
      return res.status(400).json({ error: 'This time slot is already booked' });
    }

    await db.query(
      'INSERT INTO bookings (user_id, resource_id, booking_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, resource_id, booking_date, start_time, end_time]
    );
    res.status(201).json({ message: 'Booking request sent' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// My bookings
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.id, r.name AS resource,
              DATE_FORMAT(b.booking_date, '%Y-%m-%d') AS booking_date,
              TIME_FORMAT(b.start_time, '%H:%i') AS start_time,
              TIME_FORMAT(b.end_time, '%H:%i') AS end_time,
              b.status
       FROM bookings b JOIN resources r ON b.resource_id = r.id
       WHERE b.user_id = ?
       ORDER BY b.booking_date DESC, b.start_time DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel my booking
router.patch('/:id/cancel', verifyToken, async (req, res) => {
  try {
    const [result] = await db.query(
      `UPDATE bookings SET status = 'cancelled'
       WHERE id = ? AND user_id = ? AND status IN ('pending','approved')`,
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ error: 'Cannot cancel this booking' });
    }
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;