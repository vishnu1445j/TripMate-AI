// ============================================================
// TripMate AI - Travel Route & Case-Insensitive Validator
// ============================================================

// Known city mappings for canonical casing and display
const KNOWN_CITIES = [
  'Mumbai', 'Bhavnagar', 'Goa', 'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot',
  'Delhi', 'New Delhi', 'Jaipur', 'Udaipur', 'Jodhpur', 'Bengaluru', 'Bangalore',
  'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Manali', 'Shimla', 'Agra',
  'Varanasi', 'Kochi', 'Amritsar', 'Chandigarh', 'Indore', 'Bhopal', 'Lucknow'
];

/**
 * Case-insensitive normalization helper
 * Normalizes input string, trims spaces, and capitalizes known cities accurately.
 */
export function normalizeLocation(loc) {
  if (!loc || typeof loc !== 'string') return '';
  const trimmed = loc.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  const matchedCity = KNOWN_CITIES.find(c => c.toLowerCase() === lower);
  if (matchedCity) return matchedCity;

  // Title-case fallback
  return trimmed
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Validates travel route parameters (origin & destination)
 * Enforces case-insensitive exact matching and non-empty distinct locations.
 */
export const validateRouteParams = (req, res, next) => {
  const rawOrigin = req.body.origin || req.body.from || '';
  const rawDestination = req.body.destination || req.body.to || '';

  const origin = normalizeLocation(rawOrigin);
  const destination = normalizeLocation(rawDestination);

  if (!origin) {
    return res.status(400).json({
      success: false,
      message: 'Origin / departure location is required and cannot be empty.'
    });
  }

  if (!destination) {
    return res.status(400).json({
      success: false,
      message: 'Destination location is required and cannot be empty.'
    });
  }

  // Case-insensitive exact matching check: origin and destination cannot be identical
  if (origin.toLowerCase() === destination.toLowerCase()) {
    return res.status(400).json({
      success: false,
      message: `Departure origin (${origin}) and destination cannot be the same city.`
    });
  }

  // Canonicalize onto req.body so downstream routes always use validated authoritative values
  req.body.origin = origin;
  req.body.from = origin;
  req.body.destination = destination;
  req.body.to = destination;

  // Verify that any attached researchData / aiItinerary preserves authoritative locations
  if (req.body.researchData && typeof req.body.researchData === 'object') {
    const rd = req.body.researchData;
    if (rd.params) {
      rd.params.from = origin;
      rd.params.destination = destination;
    }
  }

  next();
};
