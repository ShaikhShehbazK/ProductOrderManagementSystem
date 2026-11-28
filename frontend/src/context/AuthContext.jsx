import { createContext, useContext, useState } from 'react';
import api, { isTokenExpired, clearAuthData } from '../services/api';

const AuthContext = createContext(null);

const ROLES = ['USER', 'ADMIN', 'SUPER_ADMIN'];

function getSavedUser() {
  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email');
  const role = localStorage.getItem('role');

  if (!token || !email || isTokenExpired(token) || !ROLES.includes(role)) {
    clearAuthData();
    return null;
  }

  return { email, role };
}

async function hasAccess(url, token) {
  try {
    await api.get(url, { headers: { Authorization: `Bearer ${token}` } });
    return true;
  } catch (error) {
    if (!error.response) {
      throw error;
    }
    return error.response.status !== 403;
  }
}

async function findRole(token) {
  if (await hasAccess('/super-admin/categories', token)) {
    return 'SUPER_ADMIN';
  }
  if (await hasAccess('/admin/products', token)) {
    return 'ADMIN';
  }
  return 'USER';
}

export function getDashboardPath(role) {
  if (role === 'SUPER_ADMIN') {
    return '/super-admin/dashboard';
  }
  if (role === 'ADMIN') {
    return '/admin/dashboard';
  }
  return '/user/dashboard';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);

  async function login(email, password) {
    const response = await api.post('/users/login', { email, password });
    const token = response.data;
    const role = await findRole(token);

    localStorage.setItem('token', token);
    localStorage.setItem('email', email);
    localStorage.setItem('role', role);
    setUser({ email, role });

    return role;
  }

  function logout() {
    clearAuthData();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
