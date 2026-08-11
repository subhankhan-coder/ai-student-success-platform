const express = require('express');
const ctrl = require('../controllers/advisorController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.ADVISOR));

router.get('/students', ctrl.getStudentList);
router.get('/students/:studentId', ctrl.getStudentDetail);
router.get('/risk-predictions', ctrl.getRiskPredictions);
router.get('/analytics/performance', ctrl.getPerformanceAnalytics);
router.get('/analytics/attendance', ctrl.getAttendanceAnalytics);
router.post('/notes', ctrl.createNote);
router.get('/notes/:studentId', ctrl.getNotes);
router.post('/meetings', ctrl.scheduleMeeting);
router.get('/meetings', ctrl.getMeetings);
router.put('/meetings/:id', ctrl.updateMeeting);
router.get('/reports', ctrl.getReports);

module.exports = router;
