/**
 * AI Intelligence Engine
 * Advanced business logic and recommendation system
 */

const logger = require('../config/logger');

class AIEngine {
  /**
   * Generate comprehensive AI alerts for a product
   */
  static generateAlerts(product) {
    const alerts = [];
    const now = new Date();

    // Alert 1: Low Stock Detection
    if (product.currentStock <= product.minStock) {
      const stockPercentage = (product.currentStock / product.minStock) * 100;
      alerts.push({
        type: 'LOW_STOCK',
        severity: stockPercentage === 0 ? 'critical' : 'warning',
        icon: '⚠️',
        title: `Low Stock Alert: ${product.name}`,
        message: `Only ${product.currentStock} units remaining. Minimum threshold is ${product.minStock}.`,
        action: 'Order more stock immediately',
        timestamp: now
      });
    }

    // Alert 2: Profit Margin Analysis
    const profitMargin = product.sellingPrice - product.costPrice;
    const profitMarginPercent = (profitMargin / product.costPrice) * 100;

    if (profitMargin < 0) {
      const recommendedPrice = Math.round(product.costPrice * 1.15);
      alerts.push({
        type: 'LOSS_ALERT',
        severity: 'critical',
        icon: '📉',
        title: `Loss Making: ${product.name}`,
        message: `You're losing ₹${Math.abs(profitMargin)} per unit (${profitMarginPercent.toFixed(2)}% margin).`,
        action: `Increase price to ₹${recommendedPrice} or discontinue`,
        timestamp: now
      });
    } else if (profitMarginPercent < 10) {
      alerts.push({
        type: 'LOW_MARGIN',
        severity: 'info',
        icon: '💡',
        title: `Low Profit Margin: ${product.name}`,
        message: `Current margin is ${profitMarginPercent.toFixed(2)}%. Consider price optimization.`,
        action: 'Review pricing strategy',
        timestamp: now
      });
    }

    // Alert 3: Overstocking Detection
    if (product.currentStock > product.maxStock) {
      const excess = product.currentStock - product.maxStock;
      alerts.push({
        type: 'OVERSTOCK',
        severity: 'warning',
        icon: '📦',
        title: `Overstocking: ${product.name}`,
        message: `${excess} units above maximum stock level (${product.maxStock}).`,
        action: 'Consider promotional offers or discounts',
        timestamp: now
      });
    }

    // Alert 4: Expiry Prevention
    if (product.expiryDate) {
      const daysUntilExpiry = Math.ceil(
        (product.expiryDate - now) / (1000 * 60 * 60 * 24)
      );

      if (daysUntilExpiry < 0) {
        alerts.push({
          type: 'EXPIRED',
          severity: 'critical',
          icon: '❌',
          title: `Expired Product: ${product.name}`,
          message: `This product expired ${Math.abs(daysUntilExpiry)} days ago.`,
          action: 'Remove from inventory immediately',
          timestamp: now
        });
      } else if (daysUntilExpiry <= 15) {
        alerts.push({
          type: 'EXPIRY_WARNING',
          severity: 'warning',
          icon: '⏳',
          title: `Expiring Soon: ${product.name}`,
          message: `Expires in ${daysUntilExpiry} days.`,
          action: 'Run promotional offers (Buy 1 Get 1 Free, or 30-50% discount)',
          timestamp: now
        });
      }
    }

    return alerts;
  }

  /**
   * Generate inventory health score
   */
  static calculateInventoryHealth(products) {
    if (products.length === 0) return { score: 100, status: 'excellent' };

    let healthMetrics = {
      lowStockItems: 0,
      lossItems: 0,
      overstockItems: 0,
      expiringItems: 0,
      totalItems: products.length
    };

    products.forEach(product => {
      if (product.currentStock <= product.minStock) healthMetrics.lowStockItems++;
      if (product.sellingPrice < product.costPrice) healthMetrics.lossItems++;
      if (product.currentStock > product.maxStock) healthMetrics.overstockItems++;
      if (product.expiryDate) {
        const daysUntilExpiry = Math.ceil(
          (product.expiryDate - new Date()) / (1000 * 60 * 60 * 24)
        );
        if (daysUntilExpiry <= 15 && daysUntilExpiry > 0) {
          healthMetrics.expiringItems++;
        }
      }
    });

    // Calculate health score (0-100)
    const issueCount = 
      healthMetrics.lowStockItems + 
      healthMetrics.lossItems + 
      healthMetrics.overstockItems + 
      healthMetrics.expiringItems;
    
    const healthScore = Math.max(0, 100 - (issueCount / products.length) * 100);

    let status = 'excellent';
    if (healthScore < 50) status = 'critical';
    else if (healthScore < 70) status = 'warning';
    else if (healthScore < 85) status = 'fair';

    return {
      score: Math.round(healthScore),
      status,
      metrics: healthMetrics
    };
  }

  /**
   * Generate recommendations based on analytics
   */
  static generateRecommendations(products) {
    const recommendations = [];

    // Recommendation 1: Stock Optimization
    const lowStockItems = products.filter(p => p.currentStock <= p.minStock);
    if (lowStockItems.length > 0) {
      recommendations.push({
        id: 'restock',
        priority: 'high',
        title: '📦 Urgent Restocking Needed',
        description: `${lowStockItems.length} items are running low on stock`,
        action: 'Create purchase orders for low-stock items'
      });
    }

    // Recommendation 2: Price Optimization
    const profitableItems = products.filter(
      p => (p.sellingPrice - p.costPrice) / p.costPrice > 0.5
    );
    const unprofitableItems = products.filter(
      p => (p.sellingPrice - p.costPrice) / p.costPrice < 0.1
    );

    if (unprofitableItems.length > 0) {
      recommendations.push({
        id: 'pricing',
        priority: 'high',
        title: '💰 Price Optimization',
        description: `${unprofitableItems.length} items have low profit margins`,
        action: 'Review and adjust pricing for these items'
      });
    }

    // Recommendation 3: Clearance Sales
    const expiringItems = products.filter(p => {
      if (!p.expiryDate) return false;
      const daysUntilExpiry = Math.ceil(
        (p.expiryDate - new Date()) / (1000 * 60 * 60 * 24)
      );
      return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
    });

    if (expiringItems.length > 0) {
      recommendations.push({
        id: 'clearance',
        priority: 'medium',
        title: '🎯 Launch Clearance Campaign',
        description: `${expiringItems.length} items expiring soon`,
        action: 'Create promotional offers to clear expiring stock'
      });
    }

    return recommendations;
  }
}

module.exports = AIEngine;
