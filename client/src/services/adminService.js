import api from './api';

const adminService = {
  getUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  createUser: (payload) => api.post('/admin/users', payload).then((r) => r.data),
  updateUser: (id, payload) => api.put(`/admin/users/${id}`, payload).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  getAnalytics: () => api.get('/admin/analytics').then((r) => r.data),
  broadcast: (payload) => api.post('/admin/notifications/broadcast', payload).then((r) => r.data),
  getSettings: () => api.get('/admin/settings').then((r) => r.data),
  updateSettings: (payload) => api.put('/admin/settings', payload).then((r) => r.data),
};

export default adminService;
