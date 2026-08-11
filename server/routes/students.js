const express = require('express');
const ctrl = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.STUDENT));

router.get('/dashboard', ctrl.getDashboardOverview);
router.get('/performance', ctrl.getMyPerformance);
router.get('/attendance', ctrl.getMyAttendance);
router.get('/assignments', ctrl.getMyAssignments);
router.get('/courses', ctrl.getMyCourses);
router.post('/courses/:courseId/enroll', ctrl.enrollInCourse);
router.get('/certificates', ctrl.getMyCertificates);
router.get('/risk', ctrl.getMyRisk);

module.exports = router;
