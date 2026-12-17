// server/src/models/StoreConfig.js
const mongoose = require('mongoose');

const storeConfigSchema = new mongoose.Schema(
  {
    brandName: { type: String, default: 'TEROVA' },
    legalEntityName: { type: String, default: 'TEROVA Atelier' },
    registeredAddress: {
      type: String,
      default: 'Lower Parel, Mumbai, Maharashtra 400013, India',
    },
    gstin: { type: String, default: '' },
    cin: { type: String, default: '' },
    supportEmail: { type: String, default: 'support@terova.in' },
    supportPhone: { type: String, default: '+91 98765 43210' },
    grievanceOfficer: { type: String, default: 'Compliance Desk — TEROVA' },
    grievanceEmail: { type: String, default: 'grievance@terova.in' },
    freeShippingThreshold: { type: Number, default: 999, min: 0 },
    flatShippingFee: { type: Number, default: 99, min: 0 },
    codEnabled: { type: Boolean, default: true },
    razorpayEnabled: { type: Boolean, default: true },
    returnWindowDays: { type: Number, default: 14, min: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreConfig', storeConfigSchema);