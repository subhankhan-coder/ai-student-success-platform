const crypto = require('crypto');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const generateToken = require('../utils/generateToken');
const { sendSuccess } = require('../utils/apiResponse');
const { User, Student } = require('../models');
const { ROLES } = require('../config/constants');

let studentIdCounter = null;
const nextStudentId = async () => {
  if (studentIdCounter === null) {
    const count = await Student.countDocuments();
    studentIdCounter = count;
  }
  studentIdCounter += 1;
  return `STU${String(1000 + studentIdCounter)}`;
};

// @desc    Register a new student account
// @route   POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, program } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({ name, email, password, phone, role: ROLES.STUDENT });
  const studentId = await nextStudentId();
  const student = await Student.create({ user: user._id, studentId, program: program || 'General Studies' });

  const token = generateToken(user._id, user.role, false);

  sendSuccess(res, 201, 'Registration successful. Welcome aboard!', {
    token,
    user: user.toSafeObject(),
    profile: student,
  });
});

// @desc    Login (student / advisor / faculty / admin)
// @route   POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password, role, rememberMe } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (role && user.role !== role) {
    throw new ApiError(401, `No ${role} account found for these credentials.`);
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated. Contact an administrator.');
  }

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id, user.role, !!rememberMe);

  sendSuccess(res, 200, 'Login successful.', {
    token,
    user: user.toSafeObject(),
    rememberMe: !!rememberMe,
  });
});

// @desc    Logout (client discards token; endpoint kept for symmetry / auditing)
// @route   POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'Logged out successfully.');
});

// @desc    Get current authenticated user
// @route   GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'Current user fetched.', { user: req.user.toSafeObject() });
});

// @desc    Update own profile (name, phone, avatar, theme)
// @route   PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar, theme } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  if (theme) user.theme = theme;

  await user.save();
  sendSuccess(res, 200, 'Profile updated.', { user: user.toSafeObject() });
});

// @desc    Change password while logged in
// @route   PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();
  sendSuccess(res, 200, 'Password changed successfully.');
});

// @desc    Request a password reset token
// @route   POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond success to avoid leaking which emails are registered.
  if (!user) {
    return sendSuccess(res, 200, 'If that email is registered, a reset link has been sent.');
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // In production this would be emailed. Returned here for local/demo use.
  sendSuccess(res, 200, 'If that email is registered, a reset link has been sent.', {
    devResetToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
  });
});

// @desc    Reset password with token
// @route   POST /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) {
    throw new ApiError(400, 'Reset link is invalid or has expired.');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const token = generateToken(user._id, user.role, false);
  sendSuccess(res, 200, 'Password reset successful.', { token, user: user.toSafeObject() });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
};
