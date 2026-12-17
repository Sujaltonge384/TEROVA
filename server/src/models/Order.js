// server/src/models/Order.js
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    vendorName: { type: String, default: 'TEROVA Atelier' },
    itemStatus: {
      type: String,
      enum: ['Placed', 'Processing', 'Ready to Ship', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
    trackingNumber: { type: String, default: '' },
    name: { type: String, required: true },
    colorName: { type: String, required: true },
    sku: { type: String, required: true },
    imageUrl: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderNumber: { type: String, required: true, unique: true },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    subtotalAmount: { type: Number, default: 0, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: '' },
    discountAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['COD', 'ONLINE', 'UPI', 'CARD'],
      default: 'ONLINE',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    paymentDetails: {
      razorpayOrderId: { type: String, default: '' },
      razorpayPaymentId: { type: String, default: '' },
      sandbox: { type: Boolean, default: false },
    },
    orderStatus: {
      type: String,
      enum: ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
    courierName: { type: String, default: '' },
    trackingNumber: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ 'items.vendor': 1, createdAt: -1 });
orderSchema.index(
  { 'paymentDetails.razorpayPaymentId': 1 },
  {
    unique: true,
    partialFilterExpression: {
      'paymentDetails.razorpayPaymentId': { $type: 'string', $gt: '' },
    },
  }
);

module.exports = mongoose.model('Order', orderSchema);