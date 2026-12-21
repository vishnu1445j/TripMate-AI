import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is resolved correctly whether run from root or server directory
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

import { connectDB, getDBStatus } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import researchRoutes from './routes/researchRoutes.js';
import { requireDB } from './middleware/dbCheck.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// --- CORS: explicit allowlist with environment-gated project preview support ---
// Set CLIENT_ORIGINS in your env, comma separated.
// e.g. CLIENT_ORIGINS=https://trip-mate-ai-ashen.vercel.app,http://localhost:5173
const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Scoped strictly to this project's Vercel preview URLs. Previews are never trusted in production.
const previewPattern = /^https:\/\/trip-mate-ai-[a-z0-9-]+\.vercel\.app$/;

function isAllowedOrigin(origin) {
  // Allow same-origin / curl / server-to-server (no Origin header)
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  if (!isProd && previewPattern.test(origin)) return true;
  return false;
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: origin not allowed: ${origin}`));
    },
    credentials: true, // required for httpOnly session cookie transmission
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Behind Railway/Render/Vercel reverse proxies.
// Required for Secure cookies and for express-rate-limit to inspect the real client IP.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cookieParser());

// 200kb is ample for trips and expenses while protecting against payload-bloat DoS.
app.use(express.json({ limit: '200kb' }));

// --- Rate limiting ---
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please slow down.' },
});

// Auth endpoints are brute-force targets, so they get a tighter budget.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many attempts. Try again later.' },
});

// Research runs hit upstream APIs. Cap them per window.
const researchLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Research limit reached for this hour.' },
});

app.use('/api', generalLimiter);

// --- Health check (not rate limited into uselessness, no internals leaked) ---
app.get('/api/health', (req, res) => {
  const dbStatus = getDBStatus();
  res.json({
    status: 'ok',
    app: 'TripMate AI Backend',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

// --- Routes ---
app.use('/api/auth', authLimiter, requireDB, authRoutes);
app.use('/api/trips', requireDB, tripRoutes);
app.use('/api/expenses', requireDB, expenseRoutes);
app.use('/api/research', researchLimiter, requireDB, researchRoutes);

app.get('/', (req, res) => {
  res.type('text/plain').send('TripMate AI API. See /api/health for status.');
});

// --- 404 Handler ---
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// --- Global error handler (Express recognizes error handlers by 4 arguments) ---
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    console.error('[Server Error]', err.stack);
  } else {
    console.warn('[Client Error]', status, err.message);
  }

  res.status(status).json({
    success: false,
    message: status >= 500 && isProd ? 'Internal Server Error' : err.message,
  });
});

// --- Startup: connect first, then listen ---
let server;

async function start() {
  try {
    await connectDB();
    console.log('[TripMate Server] MongoDB connected.');
  } catch (err) {
    console.error('[TripMate Server] MongoDB connection failed:', err.message);
    // Still listen: requireDB will reject data routes with a clear 503,
    // and /api/health stays reachable so diagnostics work from outside.
  }

  server = app.listen(PORT, () => {
    console.log(`[TripMate Server] Listening on port ${PORT}`);
    console.log(`[TripMate Server] Allowed origins: ${allowedOrigins.join(', ')}`);
  });
}

// --- Graceful shutdown: hosts send SIGTERM on every deploy ---
function shutdown(signal) {
  console.log(`[TripMate Server] ${signal} received, shutting down.`);
  if (!server) process.exit(0);

  server.close(() => {
    console.log('[TripMate Server] Closed out remaining connections.');
    process.exit(0);
  });

  // Don't hang forever on a stuck connection.
  setTimeout(() => {
    console.error('[TripMate Server] Forcing shutdown.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error('[TripMate Server] Unhandled rejection:', reason);
});

start();

export default app;
