const express = require('express');
const ctrl = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.get('/', protect, ctrl.listCourses);
router.get('/:id', protect, ctrl.getCourse);
router.post('/', protect, authorize(ROLES.ADMIN, ROLES.FACULTY), ctrl.createCourse);
router.put('/:id', protect, authorize(ROLES.ADMIN, ROLES.FACULTY), ctrl.updateCourse);
router.delete('/:id', protect, authorize(ROLES.ADMIN), ctrl.deleteCourse);

module.exports = router;
