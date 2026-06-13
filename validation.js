/**
 * Input Validation Middleware
 * Sanitization and validation of incoming requests
 */

const { body, validationResult, param } = require('express-validator');
const logger = require('../config/logger');

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn(`Validation error: ${JSON.stringify(errors.array())}`);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

/**
 * Product validation rules
 */
const validateProduct = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Product name must be between 2-100 characters'),
  body('sku')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('SKU must be between 2-50 characters'),
  body('costPrice')
    .isFloat({ min: 0 })
    .withMessage('Cost price must be a positive number'),
  body('sellingPrice')
    .isFloat({ min: 0 })
    .withMessage('Selling price must be a positive number'),
  body('currentStock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('minStock')
    .isInt({ min: 0 })
    .withMessage('Minimum stock must be a non-negative integer'),
  handleValidationErrors
];

/**
 * Shop validation rules
 */
const validateShop = [
  body('businessName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Business name must be between 2-100 characters'),
  body('ownerName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Owner name must be between 2-50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('phone')
    .matches(/^[0-9]{10,12}$/)
    .withMessage('Phone must be 10-12 digits'),
  handleValidationErrors
];

module.exports = {
  validateProduct,
  validateShop,
  handleValidationErrors
};
