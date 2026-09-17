// ============================================
// TripMate AI - API Client
// ============================================
// Session lives in an httpOnly cookie set by the server.
// The browser never reads or stores the token, eliminating XSS token theft.

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const DEFAULT_TIMEOUT_MS = 15000;
// Free-tier cloud hosts cold-start slowly, so health probes have more headroom.
const HEALTH_TIMEOUT_MS = 35000;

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
      if (response.status === 401 && onUnauthorized) {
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

const put = (endpoint, body, options) =>
  request(endpoint, { method: 'PUT', body: JSON.stringify(body), ...options });

const del = (endpoint, options) => request(endpoint, { method: 'DELETE', ...options });

// --- Health Check --------------------------------------------------------

export async function checkBackendHealth() {
  try {
    const data = await request('/health', { timeout: HEALTH_TIMEOUT_MS });
    return {
      online: true,
      database: data?.database?.connected ? 'connected' : 'disconnected',
      raw: data,
    };
  } catch (error) {
    return { online: false, database: 'disconnected', error: error.message };
  }
}

// --- Auth API ------------------------------------------------------------
// No manual token handling in browser memory or localStorage.

export const authAPI = {
  register: (userData) => post('/auth/register', userData),
  login: (credentials) => post('/auth/login', credentials),
  googleLogin: (googleData) => post('/auth/google', googleData),
  logout: () => post('/auth/logout', {}),
  getMe: () => request('/auth/me'),
  updateProfile: (profileData) => put('/auth/profile', profileData),
  deleteAccount: (password) => post('/auth/delete-account', { password }),
};

// --- Trips API -----------------------------------------------------------

export const tripsAPI = {
  getTrips: () => request('/trips'),
  getTrip: (id) => request(`/trips/${encodeURIComponent(id)}`),
  createTrip: (tripData) => post('/trips', tripData),
  updateTrip: (id, tripData) => put(`/trips/${encodeURIComponent(id)}`, tripData),
  deleteTrip: (id) => del(`/trips/${encodeURIComponent(id)}`),
};

// --- Expenses API --------------------------------------------------------

export const expensesAPI = {
  getExpenses: (tripId) =>
    request(`/expenses${tripId ? `?tripId=${encodeURIComponent(tripId)}` : ''}`),
  createExpense: (expenseData) => post('/expenses', expenseData),
  updateExpense: (id, expenseData) =>
    put(`/expenses/${encodeURIComponent(id)}`, expenseData),
  deleteExpense: (id) => del(`/expenses/${encodeURIComponent(id)}`),
};

// --- Research API --------------------------------------------------------

export const researchAPI = {
  getForTrip: (tripId) => request(`/trips/${encodeURIComponent(tripId)}/research`),
  saveForTrip: (tripId, planData) =>
    post(`/trips/${encodeURIComponent(tripId)}/research`, planData),
  getMyPlans: () => request('/research/my-plans'),

  // TODO: remove after 2026-10-15 - Legacy research endpoints
  savePlan: (planData) => post('/research/save', planData),
  getLatestPlan: () => request('/research/latest'),
};

export const userSearchAPI = {
  saveRecentSearch: (searchData) => post('/auth/recent-search', searchData),
};
