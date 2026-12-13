const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiRequest(path, { method = 'GET', body, token, headers = {} } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload.detail === 'string' ? payload.detail : 'Something went wrong. Please try again.';
    throw new ApiError(message, response.status);
  }
  return payload;
}

export const authApi = {
  register: (credentials) => apiRequest('/api/auth/register', { method: 'POST', body: credentials }),
  login: (credentials) => apiRequest('/api/auth/login', { method: 'POST', body: credentials }),
  me: (token) => apiRequest('/api/auth/me', { token }),
};

export const eventsApi = {
  list: (token) => apiRequest('/api/events', { token }),
  search: (token, filters) => {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) query.set(key, value);
    });
    return apiRequest(`/api/events/search?${query.toString()}`, { token });
  },
  create: (token, event) => apiRequest('/api/events', { method: 'POST', token, body: event }),
  update: (token, id, changes) => apiRequest(`/api/events/${id}`, { method: 'PUT', token, body: changes }),
  remove: (token, id) => apiRequest(`/api/events/${id}`, { method: 'DELETE', token }),
  addSeats: (token, id, seats) => apiRequest(`/api/events/${id}/add-seats`, { method: 'POST', token, body: { seats } }),
  book: (token, id, tickets) => apiRequest(`/api/events/${id}/book`, { method: 'POST', token, body: { tickets } }),
};

export const bookingsApi = {
  mine: (token) => apiRequest('/api/bookings/me', { token }),
  cancel: (token, id) => apiRequest(`/api/bookings/${id}/cancel`, { method: 'POST', token }),
};
