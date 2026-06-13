/**
 * Shop Model (Multi-Tenant SaaS)
 * Represents a business/store in the system
 */

const mongoose = require('mongoose');

const ShopSchema = new mongoose.Schema(
  {
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [100, 'Business name cannot exceed 100 characters']
    },
    ownerName: {
      type: String,
      required: [true, 'Owner name is required'],
      trim: true,
      maxlength: [50, 'Owner name cannot exceed 50 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false // Never return password by default
    },
    phone: {
      type: String,
      match: [/^[0-9]{10,12}$/, 'Please provide a valid phone number']
    },
    businessAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String
    },
    subscription: {
      plan: {
        type: String,
        enum: ['free', 'starter', 'pro', 'enterprise'],
        default: 'free'
      },
      status: {
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active'
      },
      startDate: Date,
      renewalDate: Date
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
    collection: 'shops'
  }
);

// Index for faster queries
ShopSchema.index({ email: 1 });
ShopSchema.index({ businessName: 1 });

module.exports = mongoose.model('Shop', ShopSchema);
