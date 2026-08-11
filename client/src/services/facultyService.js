import api from './api';

const facultyService = {
  getCoursePerformance: () => api.get('/faculty/courses').then((r) => r.data),
  getStudentPerformance: (courseId) => api.get(`/faculty/courses/${courseId}/students`).then((r) => r.data),
  getAttendanceReports: (courseId) => api.get(`/faculty/courses/${courseId}/attendance`).then((r) => r.data),
  markAttendance: (payload) => api.post('/faculty/attendance', payload).then((r) => r.data),
  getAssignmentReports: (courseId) => api.get(`/faculty/courses/${courseId}/assignments`).then((r) => r.data),
  gradeAssignment: (assignmentId, payload) => api.put(`/faculty/assignments/${assignmentId}/grade`, payload).then((r) => r.data),
  getGradeAnalytics: (courseId) => api.get(`/faculty/courses/${courseId}/grade-analytics`).then((r) => r.data),
};

export default facultyService;
