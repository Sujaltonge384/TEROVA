// server/src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home' },
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  addressLine: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
  isDefault: { type: Boolean, default: false },
});

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: {
      type: String,
      enum: ['customer', 'vendor', 'staff', 'admin'],
      default: 'customer',
    },
    staffDepartment: {
      type: String,
      enum: ['', 'Catalogue', 'Operations', 'Support', 'Finance', 'CMS'],
      default: '',
    },
    phone: { type: String, trim: true, default: '' },
    avatarUrl: { type: String, default: '' },
    addresses: [addressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    cart: [cartItemSchema],

    // Security & Session Control
    isEmailVerified: { type: Boolean, default: false },
    tokenVersion: { type: Number, default: 0 },
    passwordChangedAt: { type: Date, default: null },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, default: '', select: false },
    resetPasswordToken: { type: String, default: '', select: false },
    resetPasswordExpires: { type: Date, default: null, select: false },
    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: '' },

    vendorProfile: {
      // Step 1: Business & Contact
      businessName: { type: String, trim: true, default: '' },
      storeName: { type: String, trim: true, default: '' },
      slug: { type: String, trim: true, lowercase: true, default: '' },
      vendorType: { type: String, default: '' },
      ownerName: { type: String, trim: true, default: '' },
      businessEmail: { type: String, trim: true, lowercase: true, default: '' },
      contactPhone: { type: String, trim: true, default: '' },
      businessAddress: { type: String, default: '' },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      pincode: { type: String, trim: true, default: '' },
      country: { type: String, default: 'India' },
      websiteUrl: { type: String, trim: true, default: '' },
      instagramUrl: { type: String, trim: true, default: '' },

      // Step 2: Brand & Plant-Based Material Disclosure
      brandLogo: { type: String, default: '' },
      description: { type: String, default: '' },
      categories: [{ type: String }],
      manufacturingType: { type: String, default: '' },
      materialTypes: [{ type: String }],
      materialComposition: { type: String, default: '' },
      materialSupplier: { type: String, default: '' },
      materialCertUrl: { type: String, default: '' },

      // Step 3: Legal & Fulfilment
      registrationType: { type: String, default: '' },
      panNumber: { type: String, uppercase: true, trim: true, default: '' },
      panDocUrl: { type: String, default: '' },
      gstRegistered: { type: Boolean, default: false },
      gstin: { type: String, uppercase: true, trim: true, default: '' },
      gstDocUrl: { type: String, default: '' },
      warehouseAddress: { type: String, default: '' },
      dispatchTime: { type: String, default: '1–2 Business Days' },
      acceptsReturns: { type: Boolean, default: true },

      // Marketplace Governance & Post-Approval Payout Settings
      commissionRate: { type: Number, default: 15, min: 0, max: 100 },
      status: {
        type: String,
        enum: ['none', 'pending', 'approved', 'suspended'],
        default: 'none',
      },
      bankDetails: {
        accountHolder: { type: String, default: '' },
        bankName: { type: String, default: '' },
        accountNumber: { type: String, default: '' },
        ifsc: { type: String, default: '' },
        upiId: { type: String, default: '' },
      },
      shippingSettings: {
        dispatchDays: { type: Number, default: 2 },
        freeShippingAbove: { type: Number, default: 999 },
        returnPolicyNote: { type: String, default: '14-day return on unused items' },
      },
      notifications: {
        emailOnOrder: { type: Boolean, default: true },
        lowStockAlert: { type: Boolean, default: true },
      },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) {
    this.passwordChangedAt = new Date(Date.now() - 1000);
  }
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);