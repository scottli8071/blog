import api from './index.js';

export const getPostComments = (postId, params) => api.get(`/comments/posts/${postId}`, { params });
export const postComment = (postId, data) => api.post(`/comments/posts/${postId}`, data);
export const getGuestbook = (params) => api.get('/comments/guestbook', { params });
export const postGuestbook = (data) => api.post('/comments/guestbook', data);
export const getAllComments = (params) => api.get('/comments/admin/all', { params });
export const updateCommentStatus = (id, data) => api.put(`/comments/${id}/status`, data);
export const deleteComment = (id) => api.delete(`/comments/${id}`);
