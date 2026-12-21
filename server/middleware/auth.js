import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { unauthorized } from '../lib/errors.js';

export const COOKIE_NAME = 'tripmate_session';
const SESSION_DAYS = 7;

/** Builds the session helpers around the validated settings. */
export function createAuth(env) {
  const cookieOptions = {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
  };

  function startSession(res, user) {
    const token = jwt.sign({ id: user.id, v: user.tokenVersion }, env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: `${SESSION_DAYS}d`,
    });
    res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_DAYS * 86_400_000 });
  }

  const endSession = (res) => res.clearCookie(COOKIE_NAME, cookieOptions);

  async function requireUser(req, res, next) {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw unauthorized();

    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw unauthorized('Your session has expired. Please sign in again.');
    }

    // tokenVersion goes up on a password change, which signs out every other device.
    const user = await User.findById(payload.id);
    if (!user || user.tokenVersion !== payload.v) {
      throw unauthorized('Your session has expired. Please sign in again.');
    }
    req.user = user;
    next();
  }

  return { startSession, endSession, requireUser };
}
