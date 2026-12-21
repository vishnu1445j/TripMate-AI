import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { summaryQuery } from '../schemas/reports.js';
import { getSummary } from '../services/reports.js';

export function reportRoutes() {
  const router = Router();

  router.get('/summary', validate({ query: summaryQuery }), async (req, res) => {
    res.json({ summary: await getSummary(req.user._id, req.valid.query.months) });
  });

  return router;
}
