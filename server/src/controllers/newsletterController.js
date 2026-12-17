// server/src/controllers/newsletterController.js
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const asyncHandler = require('../utils/asyncHandler');
const { sendEmailSafe } = require('../utils/mailer');

exports.subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const source = String(req.body.source || 'footer').slice(0, 40);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw Object.assign(new Error('Please enter a valid email address'), { statusCode: 400 });
  }

  const existing = await NewsletterSubscriber.findOne({ email });
  if (existing) {
    if (existing.status === 'unsubscribed') {
      existing.status = 'subscribed';
      existing.subscribedAt = new Date();
      existing.unsubscribedAt = null;
      await existing.save();
    }
    return res.json({
      success: true,
      alreadySubscribed: true,
      message: 'Welcome to TEROVA Atelier — you are on our private drop list.',
    });
  }

  await NewsletterSubscriber.create({ email, source });

  sendEmailSafe({
    to: email,
    subject: 'Welcome to TEROVA Private Drops',
    html: `<p>Thank you for joining <strong>TEROVA Atelier</strong>. You will receive early access to limited botanical-leather editions and care notes.</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Welcome to TEROVA Atelier — subscribed successfully!',
  });
});

exports.unsubscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || req.query.email || '').toLowerCase().trim();
  if (!email) {
    throw Object.assign(new Error('Email is required'), { statusCode: 400 });
  }

  await NewsletterSubscriber.findOneAndUpdate(
    { email },
    { status: 'unsubscribed', unsubscribedAt: new Date() }
  );

  res.json({ success: true, message: 'You have been unsubscribed.' });
});

exports.getSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await NewsletterSubscriber.find({ status: 'subscribed' })
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  res.json({ success: true, count: subscribers.length, subscribers });
});