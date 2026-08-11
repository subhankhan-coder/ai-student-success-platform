const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/students', require('./students'));
router.use('/advisors', require('./advisors'));
router.use('/faculty', require('./faculty'));
router.use('/courses', require('./courses'));
router.use('/notifications', require('./notifications'));
router.use('/study-plans', require('./studyPlans'));
router.use('/ai', require('./ai'));
router.use('/admin', require('./admin'));
router.use('/reports', require('./reports'));

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() });
});

module.exports = router;
