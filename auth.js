/**
 * Authentication Middleware
 * JWT token validation and shop context extraction
 */

const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

/**
 * Extract and validate JWT token
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) {
        logger.warn(`Invalid token attempt: ${err.message}`);
        return res.status(403).json({
          success: false,
          message: 'Invalid or expired token'
        });
      }
      req.user = user;
      next();
    });
  } catch (error) {
    logger.error('Authentication error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

/**
 * Extract tenant shop ID from headers
 */
const extractShopId = (req, res, next) => {
  try {
    // From JWT payload or header
    const shopId = req.user?.shopId || req.headers['x-shop-id'];

    if (!shopId) {
      return res.status(400).json({
        success: false,
        message: 'Shop ID is required'
      });
    }

    req.shopId = shopId;
    next();
  } catch (error) {
    logger.error('Shop extraction error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to extract shop context'
    });
  }
};

module.exports = {
  authenticateToken,
  extractShopId
};
