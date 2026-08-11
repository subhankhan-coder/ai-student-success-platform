import api from './api';

const studentService = {
  getDashboard: () => api.get('/students/dashboard').then((r) => r.data),
  getPerformance: () => api.get('/students/performance').then((r) => r.data),
  getAttendance: () => api.get('/students/attendance').then((r) => r.data),
  getAssignments: () => api.get('/students/assignments').then((r) => r.data),
  getCourses: () => api.get('/students/courses').then((r) => r.data),
  enroll: (courseId) => api.post(`/students/courses/${courseId}/enroll`).then((r) => r.data),
  getCertificates: () => api.get('/students/certificates').then((r) => r.data),
  getRisk: () => api.get('/students/risk').then((r) => r.data),
};

export default studentService;
