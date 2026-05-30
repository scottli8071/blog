import api from './index.js';

export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');
export const updatePassword = (data) => api.put('/auth/password', data);
export const updateProfile = (data) => api.put('/auth/profile', data);
