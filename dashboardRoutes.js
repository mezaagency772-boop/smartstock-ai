/**
 * Dashboard Routes
 * Analytics and insights endpoints
 */

const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');
const { authenticateToken, extractShopId } = require('../middleware/auth');

// Middleware
router.use(authenticateToken);
router.use(extractShopId);

/**
 * GET /api/dashboard/feed
 * Real-time AI alerts and metrics
 */
router.get('/feed', DashboardController.getDashboardFeed);

/**
 * GET /api/dashboard/analytics
 * Detailed analytics and insights
 */
router.get('/analytics', DashboardController.getAnalytics);

module.exports = router;
