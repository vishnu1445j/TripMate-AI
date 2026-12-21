import path from 'node:path';
import compression from 'compression';
import express from 'express';
import { routeNotFound } from './errors.js';

/**
 * Serves the built website from the same address as the API, so the session cookie stays first-party.
 * dir: the folder that "npm run build" makes.
 */
export function website(dir) {
  const router = express.Router();
  router.use(compression());
  // Names in /assets change with their contents, so browsers can keep them forever.
  router.use('/assets', express.static(path.join(dir, 'assets'), { immutable: true, maxAge: '1y' }), routeNotFound);
  router.use(express.static(dir, { index: false }));
  // Every other address is a page of the app. It must be fresh, because it names the current files.
  router.get('/{*page}', (req, res) => {
    res.set('Cache-Control', 'no-cache').sendFile('index.html', { root: dir });
  });
  return router;
}
