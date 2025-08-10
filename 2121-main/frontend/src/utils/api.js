import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';
const API = `${BACKEND_URL}/api`;

const apiClient = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // Health check
  getHealth: () => apiClient.get('/health'),

  // Tasks
  getTasks: (params = {}) => {
    return apiClient.get('/tasks', { params }).then(res => res.data);
  },
  
  createTask: (data) => {
    return apiClient.post('/tasks', data).then(res => res.data);
  },
  
  getTask: (taskId) => {
    return apiClient.get(`/tasks/${taskId}`).then(res => res.data);
  },
  
  updateTask: (taskId, data) => {
    return apiClient.patch(`/tasks/${taskId}`, data).then(res => res.data);
  },

  // Users
  getUsers: (params = {}) => {
    return apiClient.get('/users', { params }).then(res => res.data);
  },

  // Reminders
  getReminders: (userId) => {
    const params = userId ? { user_id: userId } : {};
    return apiClient.get('/reminders', { params }).then(res => res.data);
  },
  
  createReminder: (data) => {
    return apiClient.post('/reminders', data).then(res => res.data);
  },

  // Stats
  getStatsSummary: () => {
    return apiClient.get('/stats/summary').then(res => res.data);
  },
};