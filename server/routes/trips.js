import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { idParams } from '../schemas/common.js';
import { createTripBody, planBody, updateTripBody } from '../schemas/trips.js';
import * as trips from '../services/trips.js';

export function tripRoutes() {
  const router = Router();
  const params = idParams;

  router.get('/', async (req, res) => {
    res.json({ trips: await trips.listTrips(req.user._id) });
  });

  router.post('/', validate({ body: createTripBody }), async (req, res) => {
    res.status(201).json({ trip: await trips.createTrip(req.user._id, req.valid.body) });
  });

  router.get('/:id', validate({ params }), async (req, res) => {
    res.json({ trip: await trips.getTrip(req.user._id, req.valid.params.id) });
  });

  router.patch('/:id', validate({ params, body: updateTripBody }), async (req, res) => {
    res.json({ trip: await trips.updateTrip(req.user._id, req.valid.params.id, req.valid.body) });
  });

  router.delete('/:id', validate({ params }), async (req, res) => {
    await trips.deleteTrip(req.user._id, req.valid.params.id);
    res.status(204).end();
  });

  router.get('/:id/plan', validate({ params }), async (req, res) => {
    res.json({ plan: await trips.getPlan(req.user._id, req.valid.params.id) });
  });

  router.put('/:id/plan', validate({ params, body: planBody }), async (req, res) => {
    res.json({ plan: await trips.savePlan(req.user._id, req.valid.params.id, req.valid.body.plan) });
  });

  return router;
}
