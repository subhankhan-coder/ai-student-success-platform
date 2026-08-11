const express = require('express');
const ctrl = require('../controllers/facultyController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.FACULTY));

router.get('/courses', ctrl.getCoursePerformance);
router.get('/courses/:courseId/students', ctrl.getStudentPerformance);
router.get('/courses/:courseId/attendance', ctrl.getAttendanceReports);
router.post('/attendance', ctrl.markAttendance);
router.get('/courses/:courseId/assignments', ctrl.getAssignmentReports);
router.put('/assignments/:assignmentId/grade', ctrl.gradeAssignment);
router.get('/courses/:courseId/grade-analytics', ctrl.getGradeAnalytics);

module.exports = router;
