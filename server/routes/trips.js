import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { idParams } from '../schemas/common.js';
import { messageBody } from '../schemas/assistant.js';
import { createTripBody, generateBody, itineraryBody, updateTripBody } from '../schemas/trips.js';
import { wayQuery, offersQuery } from '../schemas/booking.js';
import * as assistant from '../services/assistant.js';
import { getBookingLinks, getFlights, getFlightSellers, getHotels, getHotelSellers, getTrains } from '../services/booking.js';
import * as itinerary from '../services/itinerary.js';
import * as trips from '../services/trips.js';
import { getTripWeather } from '../services/weather.js';

export function tripRoutes({ ai, aiLimiter, prices, trains, priceLimiter }) {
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

  router.get('/:id/weather', validate({ params }), async (req, res) => {
    res.json({ weather: await getTripWeather(await trips.findOwnTrip(req.user._id, req.valid.params.id)) });
  });

  // Everything needed to book this trip: links to the right route and date, and prices when they are set up.
  const ownTrip = (req) => trips.findOwnTrip(req.user._id, req.valid.params.id);

  router.get('/:id/booking', validate({ params }), async (req, res) => {
    res.json({ ...getBookingLinks(await ownTrip(req)), prices: prices.enabled, trains: trains.enabled });
  });

  router.get('/:id/trains', priceLimiter, validate({ params, query: wayQuery }), async (req, res) => {
    res.json(await getTrains(trains, await ownTrip(req), req.valid.query.way));
  });

  router.get('/:id/flights', priceLimiter, validate({ params, query: wayQuery }), async (req, res) => {
    res.json(await getFlights(prices, await ownTrip(req), req.valid.query.way));
  });

  router.get('/:id/flights/sellers', priceLimiter, validate({ params, query: wayQuery.extend(offersQuery.shape) }), async (req, res) => {
    const { way, token } = req.valid.query;
    res.json({ sellers: await getFlightSellers(prices, await ownTrip(req), way, token) });
  });

  router.get('/:id/hotels', priceLimiter, validate({ params }), async (req, res) => {
    res.json(await getHotels(prices, await ownTrip(req)));
  });

  router.get('/:id/hotels/sellers', priceLimiter, validate({ params, query: offersQuery }), async (req, res) => {
    res.json({ sellers: await getHotelSellers(prices, await ownTrip(req), req.valid.query.token) });
  });

  router.get('/:id/itinerary', validate({ params }), async (req, res) => {
    res.json({ itinerary: await itinerary.getItinerary(req.user._id, req.valid.params.id) });
  });

  router.put('/:id/itinerary', validate({ params, body: itineraryBody }), async (req, res) => {
    res.json({ itinerary: await itinerary.saveItinerary(req.user._id, req.valid.params.id, req.valid.body.days) });
  });

  router.post('/:id/itinerary', aiLimiter, validate({ params, body: generateBody }), async (req, res) => {
    const { params: { id }, body: { wish } } = req.valid;
    res.json({ itinerary: await itinerary.generateItinerary(ai, req.user._id, id, wish) });
  });

  router.get('/:id/messages', validate({ params }), async (req, res) => {
    res.json({ messages: await assistant.listMessages(req.user._id, req.valid.params.id) });
  });

  router.post('/:id/messages', aiLimiter, validate({ params, body: messageBody }), async (req, res) => {
    const { params: { id }, body: { text } } = req.valid;
    res.status(201).json({ messages: await assistant.askAssistant(ai, req.user._id, id, text) });
  });

  router.delete('/:id/messages', validate({ params }), async (req, res) => {
    await assistant.clearMessages(req.user._id, req.valid.params.id);
    res.status(204).end();
  });

  return router;
}
