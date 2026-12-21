import { AppError } from '../lib/errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Browsers always send Origin with a write, so this stops other websites from using a signed-in cookie. */
export function checkOrigin(req, res, next) {
  const { origin, host } = req.headers;
  const sameSite = !origin || (URL.canParse(origin) && new URL(origin).host === host);
  if (!sameSite && !SAFE_METHODS.has(req.method)) {
    throw new AppError(403, 'Requests from this website are not allowed.');
  }
  next();
}
