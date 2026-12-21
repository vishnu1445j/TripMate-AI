import { AppError } from '../lib/errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Browsers always send Origin on cross-site writes, so this stops other sites from using a signed-in cookie. */
export const checkOrigin = (allowedOrigins) => (req, res, next) => {
  const { origin } = req.headers;
  if (origin && !SAFE_METHODS.has(req.method) && !allowedOrigins.includes(origin)) {
    throw new AppError(403, 'Requests from this website are not allowed.');
  }
  next();
};
