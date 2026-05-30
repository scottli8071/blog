import api from './index.js';

export const getPublicSettings = () => api.get('/settings/public');
export const getAllSettings = () => api.get('/settings');
export const updateSettings = (data) => api.put('/settings', data);
export const getDashboardStats = () => api.get('/settings/dashboard-stats');
