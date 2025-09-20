import axiosInstance, { endpoints } from 'src/utils/axios';

import { setSession } from './utils';

// -----------------------------

export const signInWithPassword = async ({ username }) => {
  try {
    const res = await axiosInstance.post(
      endpoints.auth.signIn,
      { username },
    );

    if (res.status !== 200) throw new Error('Failed to request OTP');
    return true;
  } catch (error) {
    console.error('Error during OTP request:', error);
    throw error;
  }
};

// -----------------------------

export const verifyOtp = async ({ username, otp, ip_address, user_agent }) => {
  try {
    const params = { username, otp, ip_address, user_agent };
    const res = await axiosInstance.post(endpoints.auth.twoStep, params,
    );

    if (res.status !== 200) throw new Error('OTP verification failed');

    const { access_token, refresh_token, user } = res.data;
    await setSession(access_token, refresh_token, user);

    return true;
  } catch (error) {
    console.error('❌ Error during OTP verification:', error.response?.data || error);
    throw error.response?.data || error;
  }
};

// -----------------------------

export const resendSignUpCode = async ({ userId }) => {
  try {
    await axiosInstance.post(endpoints.auth.reSendOtp, { user_id: userId });
  } catch (error) {
    console.error('Error during OTP resend:', error);
    throw error;
  }
};

// -----------------------------

const getIpAddress = async () => {
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    return data.ip;
  } catch {
    return '0.0.0.0';
  }
};

// -----------------------------

export const signOut = async () => {
  try {
    const { userAgent } = navigator;
    const refresh_token = sessionStorage.getItem('refresh_token');
    const ip_address = await getIpAddress();

    const payload = {
      refresh_token,
      ip_address,
      user_agent: userAgent,
    };

    await axiosInstance.post(endpoints.auth.logout, payload);

    sessionStorage.clear();
    localStorage.clear();
  } catch (error) {
    console.error('Error during sign out:', error);
    throw error;
  }
};

// -----------------------------

export const forgotPassword = async ({ userName }) => {
  try {
    const { data } = await axiosInstance.post(endpoints.auth.forgotPassword, {
      username: userName,
    });
    return { data };
  } catch (error) {
    console.error('Error requesting password reset:', error);
    throw error;
  }
};

// -----------------------------

export const resetPassword = async ({ resetToken, newPassword }) => {
  try {
    const res = await axiosInstance.post(endpoints.auth.resetPassword(resetToken), {
      resetToken,
      newPassword,
    });
    return res.data;
  } catch (error) {
    console.error('Error resetting password:', error);
    throw error;
  }
};

// -----------------------------

export const validToken = async (token) => {
  try {
    const { data } = await axiosInstance.get(endpoints.auth.validToken(token));
    return data;
  } catch (error) {
    console.error('Error validating token:', error.response?.data || error.message);
    throw error;
  }
};
