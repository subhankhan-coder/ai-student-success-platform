import api from './api';

const reportService = {
  students: () => api.get('/reports/students').then((r) => r.data),
  courses: () => api.get('/reports/courses').then((r) => r.data),
  risk: () => api.get('/reports/risk').then((r) => r.data),
  attendance: () => api.get('/reports/attendance').then((r) => r.data),
};

export default reportService;
