import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
});

// Attach JWT token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Global response interceptor to handle connection/network errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If there is no response (network error, timeout, server down)
    if (!error.response) {
      console.warn('Network or connection error:', error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
