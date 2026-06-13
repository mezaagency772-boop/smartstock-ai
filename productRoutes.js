/**
 * Product Routes
 * API endpoints for product management
 */

const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productController');
const { authenticateToken, extractShopId } = require('../middleware/auth');
const { validateProduct, handleValidationErrors } = require('../middleware/validation');

// Middleware
router.use(authenticateToken);
router.use(extractShopId);

/**
 * POST /api/products
 * Add or update product
 */
router.post('/', validateProduct, ProductController.addProduct);

/**
 * GET /api/products
 * Get all products for shop
 */
router.get('/', ProductController.getProducts);

/**
 * GET /api/products/:productId
 * Get single product
 */
router.get('/:productId', ProductController.getProduct);

/**
 * DELETE /api/products/:productId
 * Delete product
 */
router.delete('/:productId', ProductController.deleteProduct);

module.exports = router;
