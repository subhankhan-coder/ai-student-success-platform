const express = require('express');
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

router.post(
  '/register',
  authLimiter,
  validateBody({ name: ['required'], email: ['required', 'email'], password: ['required', 'password'] }),
  ctrl.register
);

router.post('/login', authLimiter, validateBody({ email: ['required', 'email'], password: ['required'] }), ctrl.login);
router.post('/logout', ctrl.logout);
router.post('/forgot-password', authLimiter, validateBody({ email: ['required', 'email'] }), ctrl.forgotPassword);
router.post('/reset-password/:token', validateBody({ password: ['required', 'password'] }), ctrl.resetPassword);

router.get('/me', protect, ctrl.getMe);
router.put('/profile', protect, ctrl.updateProfile);
router.put(
  '/change-password',
  protect,
  validateBody({ currentPassword: ['required'], newPassword: ['required', 'password'] }),
  ctrl.changePassword
);

module.exports = router;
