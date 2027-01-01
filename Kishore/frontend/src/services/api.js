import axios from 'axios';
import { mockApi } from './mockData';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);

    if (!error.response) {
      const offlineMessage = 'Unable to connect to server. Please try again.';
      error.userMessage = offlineMessage;
      error.message = offlineMessage;
      return Promise.reject(error);
    }

    const serverMessage =
      error.response.data?.message || error.response.data?.error;
    if (serverMessage) {
      error.userMessage = serverMessage;
    }

    const status = error.response.status;
    const requestUrl = error?.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/auth' && window.location.pathname !== '/') {
        window.location.replace('/auth');
      }
    }
    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.userMessage ||
    error?.message ||
    fallback
  );
};

export const unwrapList = (data, keys = ['data', 'items', 'results']) => {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of keys) {
    if (Array.isArray(data[key])) return data[key];
  }
  return [];
};

export const authApi = {
  async login(credentials) {
    if (USE_MOCK) return mockApi.login(credentials);
    const { data } = await apiClient.post('/api/auth/login', credentials);
    return data;
  },

  async register(payload) {
    if (USE_MOCK) return mockApi.register(payload);
    const { data } = await apiClient.post('/api/auth/register', payload);
    return data;
  },
};

export const roomsApi = {
  async getRooms() {
    if (USE_MOCK) return mockApi.getRooms();
    const { data } = await apiClient.get('/api/rooms');
    return unwrapList(data, ['rooms', 'data', 'items']);
  },

  async createBlock(payload) {
    if (USE_MOCK) return mockApi.createBlock(payload);
    const { data } = await apiClient.post('/api/blocks', payload);
    return data;
  },

  async createRoom(payload) {
    if (USE_MOCK) return mockApi.createRoom(payload);
    const { data } = await apiClient.post('/api/rooms', payload);
    return data;
  },
};

export const allocationsApi = {
  async getAllocations() {
    if (USE_MOCK) return mockApi.getAllocations();
    const { data } = await apiClient.get('/api/allocations');
    return unwrapList(data, ['allocations', 'data', 'items']);
  },

  async getMyAllocation() {
    if (USE_MOCK) return mockApi.getMyAllocation();
    const { data } = await apiClient.get('/api/allocations/my-allocation');
    return data?.allocation ?? data ?? null;
  },

  async allocateRoom(payload) {
    if (USE_MOCK) return mockApi.allocateRoom(payload);
    const { data } = await apiClient.post('/api/allocations', payload);
    return data;
  },

  async vacateRoom(id) {
    if (USE_MOCK) return mockApi.vacateRoom(id);
    const { data } = await apiClient.delete(`/api/allocations/${id}`);
    return data;
  },

  async importCsv(file, onUploadProgress) {
    if (USE_MOCK) return mockApi.importCsv(file, onUploadProgress);
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post('/api/allocations/import-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return data;
  },
};

export const complaintsApi = {
  async getComplaints(params = {}) {
    if (USE_MOCK) return mockApi.getComplaints(params);
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    const { data } = await apiClient.get('/api/complaints', { params: cleanParams });
    return unwrapList(data, ['complaints', 'data', 'items']);
  },

  async createComplaint(payload) {
    if (USE_MOCK) return mockApi.createComplaint(payload);
    const { data } = await apiClient.post('/api/complaints', payload);
    return data;
  },

  async updateComplaintStatus(id, { status, remark }) {
    if (USE_MOCK) return mockApi.updateComplaintStatus(id, { status, remark });
    const { data } = await apiClient.patch(`/api/complaints/${id}/status`, { status, remark });
    return data;
  },

  async getComplaintUpdates(id) {
    if (USE_MOCK) return mockApi.getComplaintUpdates(id);
    const { data } = await apiClient.get(`/api/complaints/${id}/updates`);
    return unwrapList(data, ['updates', 'data', 'history', 'items']);
  },
};

export default apiClient;
