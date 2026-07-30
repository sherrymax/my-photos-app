const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const photoRoutes = require('./routes/photoRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const PHOTOS_DIR = process.env.PHOTOS_DIR || '/Users/sherry.mathews/Desktop/Photos_Export';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// API Routes
app.use('/api/photos', photoRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', photosDir: PHOTOS_DIR });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Photos App Backend running on http://localhost:${PORT}`);
  console.log(`Photos directory: ${PHOTOS_DIR}`);
});
