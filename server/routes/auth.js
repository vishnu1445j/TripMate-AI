import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import * as schemas from '../schemas/auth.js';
import * as users from '../services/users.js';

export function authRoutes({ auth, loginLimiter }) {
  const router = Router();

  router.post('/register', loginLimiter, validate({ body: schemas.registerBody }), async (req, res) => {
    const user = await users.registerUser(req.valid.body);
    auth.startSession(res, user);
    res.status(201).json({ user });
  });

  router.post('/login', loginLimiter, validate({ body: schemas.loginBody }), async (req, res) => {
    const user = await users.checkLogin(req.valid.body);
    auth.startSession(res, user);
    res.json({ user });
  });

  router.post('/logout', (req, res) => {
    auth.endSession(res);
    res.status(204).end();
  });

  router.get('/me', auth.requireUser, (req, res) => {
    res.json({ user: req.user });
  });

  router.patch('/me', auth.requireUser, validate({ body: schemas.profileBody }), async (req, res) => {
    res.json({ user: await users.updateProfile(req.user, req.valid.body) });
  });

  router.post(
    '/password',
    loginLimiter,
    auth.requireUser,
    validate({ body: schemas.changePasswordBody }),
    async (req, res) => {
      const user = await users.changePassword(req.user._id, req.valid.body);
      auth.startSession(res, user);
      res.status(204).end();
    }
  );

  router.delete(
    '/me',
    loginLimiter,
    auth.requireUser,
    validate({ body: schemas.deleteAccountBody }),
    async (req, res) => {
      await users.deleteAccount(req.user._id, req.valid.body.password);
      auth.endSession(res);
      res.status(204).end();
    }
  );

  return router;
}
