import axios from 'axios';

import { CONFIG } from 'src/config-global';

import {
  getAccessToken,
  getRefreshToken,
  refreshAccessTokenIfExpired,
} from 'src/auth/context/utils';

const axiosInstance = axios.create({
  baseURL: CONFIG.serverUrl,
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const accessToken = getAccessToken();
    const sessionKey = import.meta.env.VITE_API_SESSION_KEY ?? '';
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;

    }
    config.headers['Session-Key'] = sessionKey;

    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;

let requestQueue = [];

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const refreshToken = getRefreshToken();

    if (error.response?.status === 401 && !originalRequest._retry && refreshToken) {
      originalRequest._retry = true;

      return new Promise((mainResolve, mainReject) => {
        requestQueue.push({ resolve: mainResolve, reject: mainReject, originalRequest });
        if (!isRefreshing) {
          isRefreshing = true;
          refreshAccessTokenIfExpired()
            .then((newAccessToken) => {
              if (newAccessToken) {
                requestQueue.forEach(({ resolve: queueResolve }) => queueResolve(newAccessToken)); 
                requestQueue = []; 
              } else {
                requestQueue.forEach(({ reject: queueReject }) =>
                  queueReject('Token refresh failed')
                );
                requestQueue = [];
              }
              isRefreshing = false;
            })
            .catch((err) => {
              requestQueue.forEach(({ reject: queueReject }) => queueReject(err));
              requestQueue = [];
              isRefreshing = false;
            });
        }
      })
        .then((newAccessToken) => {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest); // Retry the original request with the new token
        })
        .catch((err) => {
          console.error('❌ Error during token refresh:', err);
          return Promise.reject(error);
        });
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

export const endpoints = {
  auth: {
    signIn: 'api/customer/send-otp/',
    twoStep: 'api/customer/verify-otp/',
    logout: 'api/customer/logout/',
    profileget: 'api/customer/profile/',
    loanDetails: 'api/customer/loan-detail/',
    getNdc: 'api/customer/get-ndc/',
    getWelcomletter: 'api/customer/get-welcome-letter/',
    getKfs: 'api/customer/get-kfs/',
  },
};