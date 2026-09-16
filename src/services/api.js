const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper to get auth header
const getAuthHeaders = () => {
  const token = localStorage.getItem('tripmate_jwt_token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Generic fetch wrapper with graceful error handling
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: getAuthHeaders(),
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }
    return data;
  } catch (error) {
    console.warn(`[TripMate API] Request to ${endpoint} failed:`, error.message);
    throw error;
  }
}

// Health & connection status check
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
    if (!res.ok) return { online: false, database: 'disconnected' };
    const data = await res.json();
    return {
      online: true,
      database: data.database?.connected ? 'connected' : 'disconnected',
      raw: data
    };
  } catch (e) {
    return { online: false, database: 'disconnected', error: e.message };
  }
}

// Authentication API
export const authAPI = {
  async register(userData) {
    const res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    if (res.token) {
      localStorage.setItem('tripmate_jwt_token', res.token);
    }
    return res;
  },

  async login(credentials) {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.token) {
      localStorage.setItem('tripmate_jwt_token', res.token);
    }
    return res;
  },

  async getMe() {
    return await request('/auth/me');
  },

  async updateProfile(profileData) {
    return await request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  logout() {
    localStorage.removeItem('tripmate_jwt_token');
  }
};

// Trips API
export const tripsAPI = {
  async getTrips() {
    return await request('/trips');
  },

  async createTrip(tripData) {
    return await request('/trips', {
      method: 'POST',
      body: JSON.stringify(tripData),
    });
  },

  async updateTrip(id, tripData) {
    return await request(`/trips/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tripData),
    });
  },

  async deleteTrip(id) {
    return await request(`/trips/${id}`, {
      method: 'DELETE',
    });
  }
};

// Expenses API
export const expensesAPI = {
  async getExpenses(tripId) {
    const query = tripId ? `?tripId=${tripId}` : '';
    return await request(`/expenses${query}`);
  },

  async createExpense(expenseData) {
    return await request('/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData),
    });
  },

  async deleteExpense(id) {
    return await request(`/expenses/${id}`, {
      method: 'DELETE',
    });
  }
};

// Research Itinerary API
export const researchAPI = {
  async savePlan(planData) {
    return await request('/research/save', {
      method: 'POST',
      body: JSON.stringify(planData),
    });
  },

  async getLatestPlan() {
    return await request('/research/latest');
  },

  async getMyPlans() {
    return await request('/research/my-plans');
  }
};

export const userSearchAPI = {
  async saveRecentSearch(searchData) {
    return await request('/auth/recent-search', {
      method: 'POST',
      body: JSON.stringify(searchData),
    });
  }
};

