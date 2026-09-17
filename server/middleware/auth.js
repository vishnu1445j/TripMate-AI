import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  // Primary authentication: httpOnly session cookie
  if (req.cookies && req.cookies.tripmate_session) {
    token = req.cookies.tripmate_session;
  }
  // TODO: remove after 2026-10-15 - Bearer token fallback for soft migration
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tripmate_super_secret_jwt_key_2026');
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists',
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, invalid token',
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  let token;

  // Primary authentication: httpOnly session cookie
  if (req.cookies && req.cookies.tripmate_session) {
    token = req.cookies.tripmate_session;
  }
  // TODO: remove after 2026-10-15 - Bearer token fallback for soft migration
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tripmate_super_secret_jwt_key_2026');
    req.user = await User.findById(decoded.id).select('-password');
  } catch (error) {
    req.user = null;
  }
  next();
};
