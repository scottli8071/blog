import api from './index.js';

export const getMediaList = (params) => api.get('/media', { params });
export const getMedia = (id) => api.get(`/media/${id}`);
export const uploadMedia = (formData) => api.post('/media/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const updateMedia = (id, data) => api.put(`/media/${id}`, data);
export const deleteMedia = (id) => api.delete(`/media/${id}`);
