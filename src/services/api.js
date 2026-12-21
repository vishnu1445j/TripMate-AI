// ============================================
// TripMate AI - API Client
// ============================================
// Session lives in an httpOnly cookie set by the server.
// The browser never reads or stores the token, eliminating XSS token theft.

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const DEFAULT_TIMEOUT_MS = 15000;

/** Error carrying the HTTP status so call sites and contexts can branch predictably. */
export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }

  get isAuthError() {
    return this.status === 401 || this.status === 403;
  }

  get isNetworkError() {
    return this.status === 0;
  }
}

// --- Global 401 handling -------------------------------------------------
// AppContext registers a centralized callback here on mount. When any request
// returns 401 (expired/invalid cookie), the app cleans session state once,
// centrally, avoiding scattered, redundant handlers.
let onUnauthorized = null;

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// --- Core request wrapper ------------------------------------------------

/**
 * Safely parse a response body without assuming valid JSON.
 * A 204 No Content, an empty response, or an HTML error page from a proxy
 * surfaces cleanly rather than throwing "Unexpected token < in JSON".
 */
async function parseBody(response) {
  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return { message: text.slice(0, 200) };
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text.slice(0, 200) };
  }
}

async function request(endpoint, options = {}) {
  const { timeout = DEFAULT_TIMEOUT_MS, headers: extraHeaders, ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: 'include', // Send and receive the httpOnly session cookie
      signal: controller.signal,
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...extraHeaders, // Merged safely without clobbering Content-Type
      },
    });

    const body = await parseBody(response);

    if (!response.ok) {
      if (response.status === 401 && onUnauthorized && !endpoint.startsWith('/auth/')) {
        onUnauthorized();
      }
      throw new ApiError(
        body?.message || `Request failed (${response.status})`,
        response.status,
        body
      );
    }

    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error.name === 'AbortError') {
      throw new ApiError('Request timed out. The server may be waking up.', 0);
    }

    // fetch rejects for offline, DNS errors, or CORS rejections.
    throw new ApiError('Cannot reach the server. Check your connection.', 0);
  } finally {
    clearTimeout(timer);
  }
}

const post = (endpoint, body, options) =>
  request(endpoint, { method: 'POST', body: JSON.stringify(body), ...options });

const put = (endpoint, body) => request(endpoint, { method: 'PUT', body: JSON.stringify(body) });
const patch = (endpoint, body) => request(endpoint, { method: 'PATCH', body: JSON.stringify(body) });
const del = (endpoint, body) =>
  request(endpoint, { method: 'DELETE', body: body === undefined ? undefined : JSON.stringify(body) });

// --- Bridge between the new API and the old screens ------------------------
// The old screens use other field names. Delete this whole block with them.

const CATEGORY_LABELS = {
  transportation: 'Transportation',
  accommodation: 'Accommodation',
  food: 'Food',
  activities: 'Activities',
  shopping: 'Shopping',
  misc: 'Other',
};
const CATEGORY_IDS = {
  ...Object.fromEntries(Object.entries(CATEGORY_LABELS).map(([id, label]) => [label.toLowerCase(), id])),
  misc: 'misc',
  miscellaneous: 'misc',
};
const PAYMENT_LABELS = { upi: 'UPI', card: 'Card', cash: 'Cash', other: 'Other' };

const isServerId = (id) => /^[0-9a-f]{24}$/i.test(id || '');
const number = (value) => (value === undefined ? undefined : Number(value));

function tripFromApi(trip) {
  const categories = {};
  for (const id of Object.keys(CATEGORY_LABELS)) {
    categories[id] = { estimated: trip.estimates[id], actual: trip.spentByCategory[id] };
  }
  return {
    ...trip,
    _id: trip.id,
    from: trip.origin,
    estimatedCost: trip.estimatedTotal,
    actualCost: trip.spent,
    categories: { ...categories, miscellaneous: categories.misc },
  };
}

function tripToApi(trip) {
  const estimates = {};
  for (const [name, value] of Object.entries(trip.categories || {})) {
    const id = CATEGORY_IDS[name.toLowerCase()];
    if (id) estimates[id] = Math.max(estimates[id] || 0, Number(value?.estimated) || 0);
  }
  return {
    origin: trip.origin || trip.from,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    travelers: number(trip.travelers),
    budget: number(trip.budget),
    travelStyle: trip.travelStyle,
    status: trip.status,
    image: trip.image,
    ...(trip.categories && { estimates }),
  };
}

const expenseFromApi = (expense) => ({
  ...expense,
  _id: expense.id,
  category: CATEGORY_LABELS[expense.category],
  paymentMethod: PAYMENT_LABELS[expense.paymentMethod],
});

function expenseToApi(expense) {
  const method = String(expense.paymentMethod || 'upi').toLowerCase();
  return {
    tripId: isServerId(expense.tripId) ? expense.tripId : null,
    description: expense.description,
    category: CATEGORY_IDS[String(expense.category).toLowerCase()],
    amount: number(expense.amount),
    date: expense.date,
    paymentMethod: Object.keys(PAYMENT_LABELS).find((id) => method.includes(id)) || 'other',
  };
}

const oneTrip = async (promise) => ({ trip: tripFromApi((await promise).trip) });
const oneExpense = async (promise) => ({ expense: expenseFromApi((await promise).expense) });

// --- API -------------------------------------------------------------------

export const authAPI = {
  register: (userData) => post('/auth/register', userData),
  login: (credentials) => post('/auth/login', credentials),
  logout: () => post('/auth/logout', {}),
  getMe: () => request('/auth/me'),
  updateProfile: ({ name, phone, homeCity, travelStyle }) =>
    patch('/auth/me', { name, phone, homeCity, travelStyle }),
  deleteAccount: (password) => del('/auth/me', { password }),
};

export const tripsAPI = {
  getTrips: async () => ({ trips: (await request('/trips')).trips.map(tripFromApi) }),
  createTrip: (trip) => oneTrip(post('/trips', tripToApi(trip))),
  updateTrip: (id, trip) => oneTrip(patch(`/trips/${id}`, tripToApi(trip))),
  deleteTrip: (id) => del(`/trips/${id}`),
};

export const expensesAPI = {
  getExpenses: async () => ({ expenses: (await request('/expenses')).expenses.map(expenseFromApi) }),
  createExpense: (expense) => oneExpense(post('/expenses', expenseToApi(expense))),
  updateExpense: (id, expense) => oneExpense(patch(`/expenses/${id}`, expenseToApi(expense))),
  deleteExpense: (id) => del(`/expenses/${id}`),
};

export const plansAPI = {
  getForTrip: async (tripId) => (await request(`/trips/${tripId}/plan`)).plan,
  saveForTrip: (tripId, plan) => put(`/trips/${tripId}/plan`, { plan }),
};
