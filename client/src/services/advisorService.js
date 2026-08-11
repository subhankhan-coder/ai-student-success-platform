import api from './api';

const advisorService = {
  getStudents: (params) => api.get('/advisors/students', { params }).then((r) => r.data),
  getStudentDetail: (id) => api.get(`/advisors/students/${id}`).then((r) => r.data),
  getRiskPredictions: () => api.get('/advisors/risk-predictions').then((r) => r.data),
  getPerformanceAnalytics: () => api.get('/advisors/analytics/performance').then((r) => r.data),
  getAttendanceAnalytics: () => api.get('/advisors/analytics/attendance').then((r) => r.data),
  addNote: (payload) => api.post('/advisors/notes', payload).then((r) => r.data),
  getNotes: (studentId) => api.get(`/advisors/notes/${studentId}`).then((r) => r.data),
  scheduleMeeting: (payload) => api.post('/advisors/meetings', payload).then((r) => r.data),
  getMeetings: () => api.get('/advisors/meetings').then((r) => r.data),
  updateMeeting: (id, payload) => api.put(`/advisors/meetings/${id}`, payload).then((r) => r.data),
  getReports: () => api.get('/advisors/reports').then((r) => r.data),
};

export default advisorService;
