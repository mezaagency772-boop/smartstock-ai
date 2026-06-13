/**
 * Product Controller
 * Handles product operations and inventory management
 */

const Product = require('../models/Product');
const AIEngine = require('../services/aiEngine');
const logger = require('../config/logger');

class ProductController {
  /**
   * Add or update product stock
   */
  static async addProduct(req, res, next) {
    try {
      const {
        barcode,
        name,
        sku,
        currentStock,
        minStock,
        maxStock,
        costPrice,
        sellingPrice,
        expiryDate,
        category,
        description,
        unit
      } = req.body;

      const shopId = req.shopId;

      // Check if product exists by barcode or SKU
      let product = null;
      if (barcode) {
        product = await Product.findOne({ shopId, barcode });
      } else if (sku) {
        product = await Product.findOne({ shopId, sku });
      }

      if (product) {
        // Update existing product
        product.currentStock = parseInt(currentStock) || product.currentStock;
        if (minStock) product.minStock = parseInt(minStock);
        if (maxStock) product.maxStock = parseInt(maxStock);
        if (sellingPrice) product.sellingPrice = parseFloat(sellingPrice);
        product.updatedAt = new Date();
        await product.save();

        logger.info(`Product updated: ${product.name} (${shopId})`);
        return res.json({
          success: true,
          message: `✅ "${product.name}" stock updated to ${product.currentStock} units`,
          product
        });
      }

      // Create new product
      const newProduct = new Product({
        shopId,
        barcode: barcode || null,
        name: name.trim(),
        sku: sku.trim(),
        currentStock: parseInt(currentStock),
        minStock: parseInt(minStock) || 5,
        maxStock: parseInt(maxStock) || 100,
        costPrice: parseFloat(costPrice),
        sellingPrice: parseFloat(sellingPrice),
        expiryDate: expiryDate || null,
        category: category || 'other',
        description: description || '',
        unit: unit || 'pcs'
      });

      await newProduct.save();
      logger.info(`New product added: ${newProduct.name} (${shopId})`);

      res.status(201).json({
        success: true,
        message: `🚀 "${newProduct.name}" added to inventory successfully`,
        product: newProduct
      });
    } catch (error) {
      logger.error('Error adding product:', error.message);
      next(error);
    }
  }

  /**
   * Get all products for a shop
   */
  static async getProducts(req, res, next) {
    try {
      const shopId = req.shopId;
      const { category, status, search } = req.query;

      let query = { shopId, isActive: true };

      if (category) query.category = category;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { sku: { $regex: search, $options: 'i' } },
          { barcode: { $regex: search, $options: 'i' } }
        ];
      }

      const products = await Product.find(query).sort({ updatedAt: -1 });

      res.json({
        success: true,
        count: products.length,
        products
      });
    } catch (error) {
      logger.error('Error fetching products:', error.message);
      next(error);
    }
  }

  /**
   * Get single product details
   */
  static async getProduct(req, res, next) {
    try {
      const { productId } = req.params;
      const shopId = req.shopId;

      const product = await Product.findOne({
        _id: productId,
        shopId
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        product
      });
    } catch (error) {
      logger.error('Error fetching product:', error.message);
      next(error);
    }
  }

  /**
   * Delete product
   */
  static async deleteProduct(req, res, next) {
    try {
      const { productId } = req.params;
      const shopId = req.shopId;

      const product = await Product.findOneAndUpdate(
        { _id: productId, shopId },
        { isActive: false, updatedAt: new Date() },
        { new: true }
      );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      logger.info(`Product deleted: ${product.name} (${shopId})`);

      res.json({
        success: true,
        message: `Product "${product.name}" deleted successfully`
      });
    } catch (error) {
      logger.error('Error deleting product:', error.message);
      next(error);
    }
  }
}

module.exports = ProductController;
