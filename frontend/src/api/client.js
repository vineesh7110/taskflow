const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';
const TOKEN_KEY = 'taskflow_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** `status` is 0 when the server could not be reached. `fields` maps field names to messages. */
export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.fields = Object.fromEntries(errors.map((e) => [e.field, e.message]));
  }
}

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

export async function request(path, { method = 'GET', body, query, signal } = {}) {
  const token = tokenStore.get();
  const params = new URLSearchParams(Object.entries(query ?? {}).filter(([, value]) => value));
  const url = `${BASE_URL}${path}${params.size ? `?${params}` : ''}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      signal,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    // Only a rejected token ends the session, not a failed login attempt.
    if (response.status === 401 && token) onSessionExpired();
    throw new ApiError(response.status, payload?.message ?? 'Something went wrong. Please try again.', payload?.errors);
  }
  return payload;
}
