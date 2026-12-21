const EARTH_KM = 6371;
const RAD = Math.PI / 180;

/** Distance in a straight line between two { latitude, longitude }. */
export function distanceKm(a, b) {
  const lat = ((b.latitude - a.latitude) * RAD) / 2;
  const lon = ((b.longitude - a.longitude) * RAD) / 2;
  const h = Math.sin(lat) ** 2 + Math.cos(a.latitude * RAD) * Math.cos(b.latitude * RAD) * Math.sin(lon) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(h));
}
