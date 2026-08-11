import api from './api';

const studyPlanService = {
  list: () => api.get('/study-plans').then((r) => r.data),
  create: (payload) => api.post('/study-plans', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/study-plans/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/study-plans/${id}`).then((r) => r.data),
  generateAI: () => api.post('/study-plans/ai-generate').then((r) => r.data),
};

export default studyPlanService;
