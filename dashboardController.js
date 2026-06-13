/**
 * Dashboard Controller
 * Analytics, metrics, and AI-driven insights
 */

const Product = require('../models/Product');
const Shop = require('../models/Shop');
const AIEngine = require('../services/aiEngine');
const logger = require('../config/logger');

class DashboardController {
  /**
   * Get comprehensive dashboard feed with AI alerts
   */
  static async getDashboardFeed(req, res, next) {
    try {
      const shopId = req.shopId;

      const products = await Product.find({
        shopId,
        isActive: true
      });

      // Generate AI alerts for all products
      const allAlerts = [];
      products.forEach(product => {
        const alerts = AIEngine.generateAlerts(product);
        allAlerts.push(...alerts);
      });

      // Sort alerts by severity
      const severityOrder = { critical: 0, warning: 1, info: 2 };
      allAlerts.sort(
        (a, b) => severityOrder[a.severity] - severityOrder[b.severity]
      );

      // Calculate metrics
      const totalItems = products.length;
      const totalValue = products.reduce(
        (sum, p) => sum + p.costPrice * p.currentStock,
        0
      );
      const totalRevenuePotential = products.reduce(
        (sum, p) => sum + p.sellingPrice * p.currentStock,
        0
      );

      const lowStockCount = products.filter(
        p => p.currentStock <= p.minStock
      ).length;
      const overstockCount = products.filter(
        p => p.currentStock > p.maxStock
      ).length;

      const unprofitableCount = products.filter(
        p => p.sellingPrice < p.costPrice
      ).length;

      // Health score
      const health = AIEngine.calculateInventoryHealth(products);
      const recommendations = AIEngine.generateRecommendations(products);

      res.json({
        success: true,
        timestamp: new Date(),
        summary: {
          totalItems,
          lowStockCount,
          overstockCount,
          unprofitableCount,
          healthScore: health.score,
          healthStatus: health.status
        },
        financials: {
          totalInventoryValue: Math.round(totalValue),
          totalRevenuePotential: Math.round(totalRevenuePotential),
          potentialProfit: Math.round(totalRevenuePotential - totalValue)
        },
        alerts: allAlerts,
        recommendations,
        inventory: {
          totalItems,
          ...health.metrics
        }
      });
    } catch (error) {
      logger.error('Error fetching dashboard:', error.message);
      next(error);
    }
  }

  /**
   * Get inventory analytics
   */
  static async getAnalytics(req, res, next) {
    try {
      const shopId = req.shopId;
      const { period = '30' } = req.query; // days

      const products = await Product.find({
        shopId,
        isActive: true
      });

      // Category-wise breakdown
      const categoryBreakdown = {};
      products.forEach(product => {
        if (!categoryBreakdown[product.category]) {
          categoryBreakdown[product.category] = {
            count: 0,
            totalValue: 0,
            totalStock: 0
          };
        }
        categoryBreakdown[product.category].count++;
        categoryBreakdown[product.category].totalValue +=
          product.costPrice * product.currentStock;
        categoryBreakdown[product.category].totalStock += product.currentStock;
      });

      // Profit analysis
      let totalProfit = 0;
      let highProfitItems = 0;
      let lowProfitItems = 0;
      let lossItems = 0;

      products.forEach(product => {
        const profitMargin = product.sellingPrice - product.costPrice;
        const profitMarginPercent = (
          (profitMargin / product.costPrice) *
          100
        ).toFixed(2);

        if (profitMargin < 0) {
          lossItems++;
        } else if (profitMarginPercent > 30) {
          highProfitItems++;
        } else if (profitMarginPercent < 10) {
          lowProfitItems++;
        }

        totalProfit += profitMargin * product.currentStock;
      });

      res.json({
        success: true,
        analytics: {
          byCategory: categoryBreakdown,
          profitAnalysis: {
            totalProfit: Math.round(totalProfit),
            highProfitItems,
            lowProfitItems,
            lossItems
          },
          topPerformers: products
            .sort(
              (a, b) =>
                (b.sellingPrice - b.costPrice) * b.currentStock -
                (a.sellingPrice - a.costPrice) * a.currentStock
            )
            .slice(0, 5),
          slowMoving: products
            .filter(p => p.currentStock > p.maxStock)
            .slice(0, 5)
        }
      });
    } catch (error) {
      logger.error('Error fetching analytics:', error.message);
      next(error);
    }
  }
}

module.exports = DashboardController;
