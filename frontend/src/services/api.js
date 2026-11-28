import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export function isTokenExpired(token) {
  try {
    const payloadPart = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(payloadPart));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function clearAuthData() {
  localStorage.removeItem('token');
  localStorage.removeItem('email');
  localStorage.removeItem('role');
}

export function getErrorMessage(error) {
  const data = error.response?.data;

  if (typeof data === 'string' && data.trim() !== '') {
    return data;
  }
  if (!error.response || error.response.status >= 500) {
    return 'Unable to reach the server. Please try again later.';
  }
  if (error.response.status === 403) {
    return 'The request could not be completed. You may not have permission, or the server rejected the data. If this continues, log out and log in again.';
  }
  return 'Something went wrong. Please try again.';
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = localStorage.getItem('token');
    if (token && isTokenExpired(token)) {
      clearAuthData();
      window.location.href = '/login?expired=true';
    }
    return Promise.reject(error);
  }
);

export default api;
