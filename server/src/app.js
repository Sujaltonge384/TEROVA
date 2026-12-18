// server/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Trust Render's reverse proxy (required for express-rate-limit and client IP in production)
app.set('trust proxy', 1);

// 1. Security HTTP Headers
app.disable('x-powered-by');
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

// 2. Strict Production CORS with Explicit Preflight Support
const extraOrigins = (process.env.ADDITIONAL_ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = [
  'https://www.terovaa.cv',
  'https://terovaa.cv',
  'https://verdant-hide.vercel.app',
  process.env.CLIENT_URL?.replace(/\/$/, ''),
  ...extraOrigins,
  ...(process.env.NODE_ENV !== 'production'
    ? ['http://localhost:3000', 'http://127.0.0.1:3000']
    : []),
].filter(Boolean);

const previewOriginRegex = process.env.VERCEL_PREVIEW_REGEX
  ? new RegExp(process.env.VERCEL_PREVIEW_REGEX)
  : null;

const isOriginAllowed = (origin) => {
  if (!origin) return true; // Allow non-browser requests (Postman, server-to-server, mobile app)
  const cleanOrigin = origin.replace(/\/$/, '').toLowerCase();

  if (allowedOrigins.some((o) => o.toLowerCase() === cleanOrigin)) return true;
  if (/^https?:\/\/([a-z0-9-]+\.)?terovaa\.cv$/i.test(cleanOrigin)) return true;
  if (previewOriginRegex && previewOriginRegex.test(cleanOrigin)) return true;

  return false;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
  ],
  exposedHeaders: ['Set-Cookie'],
  optionsSuccessStatus: 204,
};

// Apply CORS to all incoming requests
app.use(cors(corsOptions));

// Explicitly answer preflight OPTIONS requests across all routes
app.options('*', cors(corsOptions));

// 3. Cap payload size & capture rawBody for Razorpay webhook HMAC checks
const captureRawBody = (req, res, buf) => {
  if (buf && buf.length) {
    req.rawBody = buf.toString('utf8');
  }
};

app.use('/api/v1/cms', express.json({ limit: '250kb', verify: captureRawBody }));
app.use('/api/v1/user', express.json({ limit: '250kb', verify: captureRawBody }));
app.use(express.json({ limit: '200kb', verify: captureRawBody }));

// 4. Recursive NoSQL Injection Sanitizer (body, params, AND query)
const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    obj.forEach((item) => sanitizeObject(item));
    return obj;
  }
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
    } else if (typeof obj[key] === 'object') {
      sanitizeObject(obj[key]);
    }
  }
  return obj;
};

app.use((req, res, next) => {
  try {
    if (req.body) sanitizeObject(req.body);
    if (req.params) sanitizeObject(req.params);
    if (req.query) sanitizeObject(req.query);
  } catch {
    // Ignore immutable getter edge cases
  }
  next();
});

// 5. Layered Rate Limiters (Preflight OPTIONS always skipped)
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    skip: (req) => req.method === 'OPTIONS',
  })
);

const authBruteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skip: (req) => req.method === 'OPTIONS',
  message: {
    success: false,
    message: 'Too many authentication attempts. Try again in 15 minutes.',
  },
});

app.use('/api/v1/auth/login', authBruteLimiter);
app.use('/api/v1/auth/verify-2fa', authBruteLimiter);
app.use('/api/v1/auth/register', authBruteLimiter);
app.use('/api/v1/auth/forgot-password', authBruteLimiter);
app.use('/api/v1/auth/reset-password', authBruteLimiter);

app.use(
  '/api/v1/support',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    skip: (req) => req.method === 'OPTIONS',
    message: { success: false, message: 'Too many support requests. Please wait.' },
  })
);

app.use(
  '/api/v1/orders',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    skip: (req) => req.method === 'OPTIONS',
    message: { success: false, message: 'Too many order requests. Please slow down.' },
  })
);

// Health & Root Endpoints
app.get('/', (req, res) =>
  res.json({ success: true, message: 'TEROVA API is live' })
);
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// API Routes
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/products', require('./routes/productRoutes'));
app.use('/api/v1/user', require('./routes/userRoutes'));
app.use('/api/v1/orders', require('./routes/orderRoutes'));
app.use('/api/v1/admin', require('./routes/adminRoutes'));
app.use('/api/v1/coupons', require('./routes/couponRoutes'));
app.use('/api/v1/support', require('./routes/supportRoutes'));
app.use('/api/v1/vendor', require('./routes/vendorRoutes'));
app.use('/api/v1/cms', require('./routes/cmsRoutes'));
app.use('/api/v1/newsletter', require('./routes/newsletterRoutes'));
app.use('/api/v1/reviews', require('./routes/reviewRoutes'));

app.use(errorHandler);

module.exports = app;