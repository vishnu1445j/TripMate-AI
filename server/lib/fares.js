/**
 * What a bus or train ticket usually costs, worked out from the distance in a straight line.
 * Nobody offers live bus fares to an app like this, so these are shown as estimates.
 *
 * Fitted in December 2026 to the fares on ConfirmTkt (15 routes) and redBus (10 routes, 96 buses), 100 to 1,760 km.
 * All 15 train routes were inside their range, and more than 8 of 10 private buses.
 * Fit again when Indian Railways changes its fares.
 */
const TRAIN_CLASSES = [
  { name: 'Sleeper', base: 131, perKm: 0.48 },
  { name: 'AC 3-tier', base: 377, perKm: 1.16 },
  { name: 'AC 2-tier', base: 505, perKm: 1.68 },
];
// Tracks that go around the sea or hills make the ticket cost more than the straight line says.
const TRAIN_RANGE = [0.8, 1.4];
const BUS_PER_KM = [1.7, 6.5];

const roundTo = (step, value) => Math.max(step, Math.round(value / step) * step);

/** For one person in a private bus: { low, high }. */
export function busEstimate(km) {
  const [low, high] = BUS_PER_KM.map((rate) => roundTo(50, rate * km));
  return { low: Math.max(low, 50), high: Math.max(high, 100) };
}

/** For one person in an ordinary express train, by class: [{ name, low, high }]. */
export const trainEstimate = (km) =>
  TRAIN_CLASSES.map(({ name, base, perKm }) => {
    const [low, high] = TRAIN_RANGE.map((share) => roundTo(10, share * (base + perKm * km)));
    return { name, low, high };
  });
