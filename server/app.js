import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { isDBConnected } from './config/db.js';
import { createAuth } from './middleware/auth.js';
import { errorHandler, routeNotFound } from './middleware/errors.js';
import { checkOrigin } from './middleware/origin.js';
import { authRoutes } from './routes/auth.js';
import { expenseRoutes } from './routes/expenses.js';
import { reportRoutes } from './routes/reports.js';
import { tripRoutes } from './routes/trips.js';

const WINDOW_MS = 15 * 60 * 1000;

const limiter = (limit, message, options) =>
  rateLimit({ windowMs: WINDOW_MS, limit, standardHeaders: true, legacyHeaders: false, message: { message }, ...options });

/** Builds the API without connecting or listening, so tests can use it directly. */
export function createApp(env, { apiLimit = 600, loginLimit = 20 } = {}) {
  const app = express();
  const auth = createAuth(env);

  app.disable('x-powered-by');
  app.set('trust proxy', 1); // One proxy (Render, Railway) in front: needed for the real client IP.

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGINS, credentials: true }));

  app.get('/api/health', (req, res) => {
    const connected = isDBConnected();
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'down', database: { connected } });
  });

  app.use('/api', limiter(apiLimit, 'Too many requests. Please wait a few minutes.'));
  app.use(checkOrigin(env.CLIENT_ORIGINS));
  app.use(cookieParser());
  app.use(express.json({ limit: '200kb' }));

  // Only failed attempts count, so normal use never locks anyone out.
  const loginLimiter = limiter(loginLimit, 'Too many attempts. Please try again in 15 minutes.', {
    skipSuccessfulRequests: true,
  });

  app.use('/api/auth', authRoutes({ auth, loginLimiter }));
  app.use('/api/trips', auth.requireUser, tripRoutes());
  app.use('/api/expenses', auth.requireUser, expenseRoutes());
  app.use('/api/reports', auth.requireUser, reportRoutes());

  app.use(routeNotFound);
  app.use(errorHandler);
  return app;
}
