// server/src/utils/mailer.js
const nodemailer = require('nodemailer');

const parseSender = (raw = '') => {
  const str = String(raw || '').trim();
  const match = str.match(/^"?([^"<]+)"?\s*<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim(), email: match[2].trim() };
  }
  return {
    name: 'TEROVA Atelier',
    email: str || process.env.SMTP_USER || 'support@terovaa.cv',
  };
};

const getSmtpTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.zoho.in',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: String(process.env.SMTP_SECURE) === 'true',
    connectionTimeout: 10000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

exports.sendEmailSafe = async ({ to, subject, html, text, replyTo }) => {
  if (!to) return null;

  const sender = parseSender(process.env.EMAIL_FROM);
  const plainText = text || String(html || '').replace(/<[^>]+>/g, '');
  const replyAddress = replyTo || sender.email;

  // 1. Resend HTTP API (HTTPS Port 443 — Works on Render Free Tier)
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${sender.name} <${sender.email}>`,
          to: Array.isArray(to) ? to : [to],
          reply_to: replyAddress,
          subject,
          html,
          text: plainText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Resend HTTP ${res.status}`);
      }
      return data;
    } catch (err) {
      console.error('Mail dispatch failed (Resend):', err.message);
      return null;
    }
  }

  // 2. Brevo HTTP API (HTTPS Port 443 — Works on Render Free Tier)
  if (process.env.BREVO_API_KEY) {
    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender,
          to: [{ email: to }],
          replyTo: { email: replyAddress },
          subject,
          htmlContent: html,
          textContent: plainText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Brevo HTTP ${res.status}`);
      }
      return data;
    } catch (err) {
      console.error('Mail dispatch failed (Brevo):', err.message);
      return null;
    }
  }

  // 3. Fallback: Nodemailer SMTP (Works on localhost or Paid Render tier)
  const transporter = getSmtpTransporter();
  if (!transporter) {
    console.log(`[Mail Skipped]: No RESEND_API_KEY, BREVO_API_KEY, or SMTP_* set (to=${to})`);
    return null;
  }

  try {
    return await transporter.sendMail({
      from: `"${sender.name}" <${sender.email}>`,
      to,
      replyTo: replyAddress,
      subject,
      html,
      text: plainText,
    });
  } catch (err) {
    console.error('Mail dispatch failed:', err.message);
    return null;
  }
};