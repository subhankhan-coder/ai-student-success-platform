const express = require('express');
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many AI requests. Please slow down.' },
});

router.use(protect, aiLimiter);

router.post('/tutor', ctrl.tutor);
router.post('/resume-review', ctrl.resumeReview);
router.post('/learning-recommendations', ctrl.learningRecommendations);
router.post('/career-guidance', ctrl.careerGuidance);
router.post('/skill-gap', ctrl.skillGapAnalysis);
router.post('/learning-roadmap', ctrl.learningRoadmap);
router.post('/explain-concept', ctrl.explainConcept);
router.post('/assignment-help', ctrl.assignmentHelp);
router.post('/exam-prep', ctrl.examPrep);
router.post('/quiz-generator', ctrl.quizGenerator);

module.exports = router;
