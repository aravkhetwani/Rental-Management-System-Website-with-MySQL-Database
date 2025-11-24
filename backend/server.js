const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enhanced CORS configuration
app.use(cors({
  origin: true, // Allow all origins for testing
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
// Add after auth routes
app.use('/api/properties', require('./routes/properties'));
app.use('/api/contracts', require('./routes/contracts'));

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Rental Management API is working!' });
});

// Database test route
app.get('/api/test-db', async (req, res) => {
  try {
    const db = require('./config/database');
    const [results] = await db.promise().execute('SELECT 1 as test');
    res.json({ database: 'connected', test: results });
  } catch (error) {
    res.status(500).json({ database: 'error', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Database: ${process.env.DB_NAME}`);
  console.log(`🔗 Test URL: http://localhost:${PORT}/api/test`);
});