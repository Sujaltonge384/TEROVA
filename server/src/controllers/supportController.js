// server/src/controllers/supportController.js
const mongoose = require('mongoose');
const SupportCase = require('../models/SupportCase');
const asyncHandler = require('../utils/asyncHandler');
const { sendEmailSafe } = require('../utils/mailer');
const { logAudit } = require('../utils/audit');

exports.createTicket = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').toLowerCase().trim();
  const orderNumber = String(req.body.orderNumber || '').trim();
  const topic = String(req.body.topic || 'Other').trim();
  const message = String(req.body.message || '').trim();

  if (name.length < 2) {
    throw Object.assign(new Error('Please enter your full name'), { statusCode: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw Object.assign(new Error('Please enter a valid email address'), { statusCode: 400 });
  }
  if (message.length < 5) {
    throw Object.assign(new Error('Message must be at least 5 characters'), { statusCode: 400 });
  }

  const ticket = await SupportCase.create({
    caseNumber: `SUP-${Date.now().toString().slice(-6)}`,
    name,
    email,
    orderNumber,
    topic,
    message,
  });

  sendEmailSafe({
    to: email,
    subject: `[${ticket.caseNumber}] Support Request Received — TEROVA`,
    html: `<p>Hi ${name},</p><p>We have received your request (${topic}) under reference <strong>${ticket.caseNumber}</strong>. Our Grievance &amp; Client Care team acknowledges enquiries within 48 hours.</p>`,
  });
  
  res.status(201).json({ success: true, ticket });
});

exports.getAllTickets = asyncHandler(async (req, res) => {
  const tickets = await SupportCase.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, tickets });
});

exports.updateTicket = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw Object.assign(new Error('Invalid ticket ID'), { statusCode: 400 });
  }

  const updates = {};
  if (req.body.status !== undefined) updates.status = req.body.status;
  if (req.body.adminNote !== undefined) updates.adminNote = String(req.body.adminNote).trim();

  const ticket = await SupportCase.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!ticket) {
    throw Object.assign(new Error('Support ticket not found'), { statusCode: 404 });
  }

  await logAudit({
    req,
    action: 'SUPPORT_TICKET_UPDATE',
    entity: 'SupportCase',
    entityId: ticket.caseNumber,
    summary: `Ticket ${ticket.caseNumber} moved to ${ticket.status}`,
  });

  res.json({ success: true, ticket });
});