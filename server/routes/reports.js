const express = require('express');
const ctrl = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.ADVISOR));

router.get('/students', ctrl.studentPerformanceReport);
router.get('/courses', ctrl.courseReport);
router.get('/risk', ctrl.riskReport);
router.get('/attendance', ctrl.attendanceReport);

module.exports = router;
