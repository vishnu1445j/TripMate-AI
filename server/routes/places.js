import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { placesQuery } from '../schemas/places.js';
import { searchPlaces } from '../services/places.js';

export function placeRoutes() {
  const router = Router();

  router.get('/', validate({ query: placesQuery }), async (req, res) => {
    res.json({ places: await searchPlaces(req.valid.query.q) });
  });

  return router;
}
