/**
 * Product Model
 * Represents inventory items for each shop
 */

const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: [true, 'Shop ID is required']
    },
    barcode: {
      type: String,
      sparse: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters']
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true
    },
    category: {
      type: String,
      enum: ['groceries', 'electronics', 'clothing', 'health', 'other'],
      default: 'other'
    },
    currentStock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock cannot be negative']
    },
    minStock: {
      type: Number,
      required: true,
      default: 5,
      min: [0, 'Minimum stock cannot be negative']
    },
    maxStock: {
      type: Number,
      default: 100
    },
    costPrice: {
      type: Number,
      required: [true, 'Cost price is required'],
      min: [0, 'Cost price cannot be negative']
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative']
    },
    expiryDate: {
      type: Date,
      default: null
    },
    unit: {
      type: String,
      enum: ['kg', 'ltr', 'pcs', 'box', 'bag'],
      default: 'pcs'
    },
    supplier: {
      name: String,
      contact: String
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    collection: 'products'
  }
);

// Compound index for multi-tenant queries
ProductSchema.index({ shopId: 1, barcode: 1 });
ProductSchema.index({ shopId: 1, name: 1 });
ProductSchema.index({ shopId: 1, currentStock: 1 });

// Virtual for profit margin
ProductSchema.virtual('profitMargin').get(function() {
  return this.sellingPrice - this.costPrice;
});

ProductSchema.virtual('profitMarginPercent').get(function() {
  if (this.costPrice === 0) return 0;
  return ((this.profitMargin / this.costPrice) * 100).toFixed(2);
});

ProductSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', ProductSchema);
