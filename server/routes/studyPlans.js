const express = require('express');
const ctrl = require('../controllers/studyPlanController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.STUDENT));

router.get('/', ctrl.listPlans);
router.post('/', ctrl.createPlan);
router.post('/ai-generate', ctrl.generateAIPlan);
router.put('/:id', ctrl.updatePlan);
router.delete('/:id', ctrl.deletePlan);

module.exports = router;
