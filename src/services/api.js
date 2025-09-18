/**
 * API Service for AFFORDMED URL Shortener Frontend
 * Handles all communication with the backend microservice
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
const HEALTH_URL = (process.env.REACT_APP_HEALTH_URL || API_BASE_URL).replace(/\/api$/, '') + '/health';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
      data: config.data,
      params: config.params,
      timestamp: new Date().toISOString()
    });
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging
api.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      data: response.data,
      timestamp: new Date().toISOString()
    });
    return response;
  },
  (error) => {
    console.error('[API Response Error]', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
      timestamp: new Date().toISOString()
    });
    return Promise.reject(error);
  }
);

// API service functions
export const urlService = {
  // Create a new short URL
  createShortUrl: async (urlData) => {
    try {
      const response = await api.post('/shorturls', urlData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create short URL');
    }
  },

  // Get statistics for a specific short URL
  getUrlStats: async (shortcode) => {
    try {
      const response = await api.get(`/shorturls/${shortcode}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get URL statistics');
    }
  },

  // Get all URLs
  getAllUrls: async () => {
    try {
      const response = await api.get('/shorturls');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get all URLs');
    }
  },

  // Health check
  checkHealth: async () => {
    try {
      // Health endpoint is exposed at the service root, not under /api
      const response = await axios.get(HEALTH_URL);
      return response.data;
    } catch (error) {
      throw new Error('Backend service is not available');
    }
  }
};

export default api;
