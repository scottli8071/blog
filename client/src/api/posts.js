import api from './index.js';

export const getPosts = (params) => api.get('/posts', { params });
export const getPost = (slug) => api.get(`/posts/${slug}`);
export const getFeaturedPosts = () => api.get('/posts/featured');
export const getAllPosts = (params) => api.get('/posts/admin/all', { params });
export const createPost = (data) => api.post('/posts', data);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);
