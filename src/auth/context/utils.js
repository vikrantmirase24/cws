import axios from 'axios';

import { paths } from 'src/routes/paths';

import { STORAGE_KEY } from './constant';

export function jwtDecode(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token format');
    const payload = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payload);
  } catch (err) {
    console.error('Error decoding token:', err);
    return null;
  }
}

export function isAccessTokenValid(token) {
  const decoded = jwtDecode(token);
  return decoded?.exp && decoded.exp * 1000 > Date.now();
}

export function isTokenExpired(token, bufferSeconds = 60) {
  const decoded = jwtDecode(token);
  return !decoded?.exp || decoded.exp * 1000 - Date.now() <= bufferSeconds * 1000;
}

export function getAccessToken() {
  return sessionStorage.getItem(STORAGE_KEY.ACCESS);
}

export function getRefreshToken() {
  return sessionStorage.getItem(STORAGE_KEY.REFRESH);
}

export function setSession(accessToken, refreshToken, userData) {
  if (accessToken) {
    sessionStorage.setItem(STORAGE_KEY.ACCESS, accessToken);
    axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  }

  if (refreshToken) {
    sessionStorage.setItem(STORAGE_KEY.REFRESH, refreshToken); // Stored only once during login
  }

  if (userData) {
    sessionStorage.setItem(STORAGE_KEY.USER, JSON.stringify(userData));
  }
}

export async function refreshAccessTokenIfExpired(onTokenRefreshed) {
  const refreshToken = getRefreshToken();
  const accessToken = getAccessToken();

  if (accessToken && !isTokenExpired(accessToken)) {
    return accessToken;
  }

  try {
    const response = await axios.post('http://localhost:8000/api/customer/token/refresh/', {
      refresh: refreshToken,
    });

    const newAccessToken = response.data.access;
    if (newAccessToken) {
      const userData = JSON.parse(sessionStorage.getItem(STORAGE_KEY.USER));
      setSession(newAccessToken, null, userData); // don't overwrite refresh token
      if (onTokenRefreshed) onTokenRefreshed(newAccessToken);
    }

    return newAccessToken;
  } catch (err) {
    console.warn('🔴 Failed to refresh access token:', err);
    return null;
  }
}

let inactivityTimeout;

export const startInactivityTimer = (timeout = 15 * 60 * 1000) => {
  resetInactivityTimer();

  const handleActivity = () => {
    resetInactivityTimer(timeout);
  };

  window.addEventListener('mousemove', handleActivity);
  window.addEventListener('keydown', handleActivity);
  window.addEventListener('click', handleActivity);
};

export const resetInactivityTimer = (timeout = 15 * 60 * 1000) => {
  clearTimeout(inactivityTimeout);

  inactivityTimeout = setTimeout(() => {
    const accessToken = getAccessToken();

    if (accessToken && isTokenExpired(accessToken, 0)) {
      sessionStorage.clear(); // 🔥 Clear all data
      setSession(null, null, null); // Clear auth headers
      window.location.href = paths.auth.signIn; // Redirect to login
    }
  }, timeout);
};
