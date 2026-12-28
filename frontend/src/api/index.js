import { today } from '../utils/dates.js';
import { request } from './client.js';

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  profile: () => request('/auth/profile'),
  forgotPassword: (body) => request('/auth/forgot-password', { method: 'POST', body }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body }),
};

export const tasksApi = {
  list: (query, signal) => request('/tasks', { query, signal }),
  summary: () => request('/tasks/summary', { query: { today: today() } }),
  get: (id, signal) => request(`/tasks/${id}`, { signal }),
  create: (body) => request('/tasks', { method: 'POST', body }),
  update: (id, body) => request(`/tasks/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};

/** Free hosting puts the API to sleep; calling it early hides part of the start-up time. */
export const wakeServer = () => request('/health').catch(() => {});
