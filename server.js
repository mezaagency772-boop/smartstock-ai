/**
 * SmartStock AI - Main Server Entry Point
 * Production-ready inventory management system
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { connectDatabase } = require('./config/database');
const logger = require('./config/logger');
const errorHandler = require('./middleware/errorHandler');

const productRoutes = require('./routes/productRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 🔐 SECURITY & MIDDLEWARE SETUP
// ==========================================

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.API_RATE_WINDOW) || 900000,
  max: parseInt(process.env.API_RATE_LIMIT) || 100,
  message: 'Too many requests, please try again later'
});

app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Shop-ID']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Logging
app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));

// Static files
app.use(express.static('public'));

// ==========================================
// 📊 API ROUTES
// ==========================================

app.use('/api/products', productRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🤖 SmartStock AI is running',
    timestamp: new Date(),
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use(errorHandler);

// ==========================================
// 🚀 SERVER STARTUP
// ==========================================

const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Start server
    app.listen(PORT, () => {
      logger.info(`\n`);
      logger.info(`🤖 SmartStock AI Engine Started Successfully!`);
      logger.info(`📊 Server running on http://localhost:${PORT}`);
      logger.info(`🔗 API Base: http://localhost:${PORT}/api`);
      logger.info(`\n`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', () => {
  logger.info('\n\n📴 Shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
