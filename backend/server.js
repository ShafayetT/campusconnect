require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/resources', require('./routes/resources'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/requests', require('./routes/requests'));
app.get('/', (req, res) => {
  res.send('Welcome to CampusConnect Backend!');
});

app.get('/api/test-db', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM categories');
    res.json({ message: 'Database connected', categories: rows[0].total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Cannot start server:', err.message);
    return;
  }
  console.log(`Server running on port ${PORT}`);
});