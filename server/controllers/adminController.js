const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const {
  User, Student, Faculty, Advisor, Course, RiskPrediction, Notification,
} = require('../models');
const { ROLES } = require('../config/constants');

// @desc  List all users with optional role filter/search/pagination
// @route GET /api/admin/users
const listUsers = asyncHandler(async (req, res) => {
  const { role = '', search = '', page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  sendSuccess(res, 200, 'Users fetched.', { users }, { total, page: Number(page), limit: Number(limit) });
});

// @desc  Create a user of any role (advisor/faculty/admin/student)
// @route POST /api/admin/users
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, department } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'A user with this email already exists.');

  const user = await User.create({ name, email, password, phone, role });

  if (role === ROLES.STUDENT) {
    const count = await Student.countDocuments();
    await Student.create({ user: user._id, studentId: `STU${1000 + count + 1}` });
  } else if (role === ROLES.FACULTY) {
    const count = await Faculty.countDocuments();
    await Faculty.create({ user: user._id, facultyId: `FAC${1000 + count + 1}`, department });
  } else if (role === ROLES.ADVISOR) {
    const count = await Advisor.countDocuments();
    await Advisor.create({ user: user._id, advisorId: `ADV${1000 + count + 1}`, department });
  }

  sendSuccess(res, 201, 'User created.', { user: user.toSafeObject() });
});

// @desc  Update a user (active status, role fields, etc.)
// @route PUT /api/admin/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const { name, phone, isActive, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (isActive !== undefined) user.isActive = isActive;
  if (role) user.role = role;

  await user.save();
  sendSuccess(res, 200, 'User updated.', { user: user.toSafeObject() });
});

// @desc  Delete a user
// @route DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  await Promise.all([
    Student.deleteOne({ user: user._id }),
    Faculty.deleteOne({ user: user._id }),
    Advisor.deleteOne({ user: user._id }),
  ]);
  sendSuccess(res, 200, 'User deleted.');
});

// @desc  Platform-wide analytics for admin dashboard
// @route GET /api/admin/analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const [totalStudents, totalFaculty, totalAdvisors, totalCourses, risks] = await Promise.all([
    Student.countDocuments(),
    Faculty.countDocuments(),
    Advisor.countDocuments(),
    Course.countDocuments({ isActive: true }),
    RiskPrediction.find().sort({ createdAt: -1 }),
  ]);

  const latestByStudent = {};
  risks.forEach((r) => { if (!latestByStudent[r.student]) latestByStudent[r.student] = r; });
  const riskCounts = { low: 0, medium: 0, high: 0 };
  Object.values(latestByStudent).forEach((r) => { riskCounts[r.riskLevel] += 1; });

  const coursesByCategory = await Course.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 }, enrolled: { $sum: '$enrolledCount' } } },
  ]);

  sendSuccess(res, 200, 'Analytics fetched.', {
    totals: { totalStudents, totalFaculty, totalAdvisors, totalCourses },
    riskCounts,
    coursesByCategory: coursesByCategory.map((c) => ({ category: c._id, count: c.count, enrolled: c.enrolled })),
  });
});

// @desc  Broadcast a system notification to a role or all users
// @route POST /api/admin/notifications/broadcast
const broadcastNotification = asyncHandler(async (req, res) => {
  const { title, message, role } = req.body;
  if (!title || !message) throw new ApiError(400, 'Title and message are required.');

  const query = role ? { role } : {};
  const users = await User.find(query).select('_id');
  await Notification.insertMany(users.map((u) => ({ user: u._id, title, message, type: 'system' })));

  sendSuccess(res, 201, `Notification sent to ${users.length} user(s).`);
});

// @desc  Platform settings (placeholder get/update for demo purposes)
// @route GET/PUT /api/admin/settings
let platformSettings = {
  platformName: 'AI Student Success Platform',
  maintenanceMode: false,
  allowSelfRegistration: true,
  riskThresholdHigh: 66,
  riskThresholdMedium: 33,
};

const getSettings = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'Settings fetched.', { settings: platformSettings });
});

const updateSettings = asyncHandler(async (req, res) => {
  platformSettings = { ...platformSettings, ...req.body };
  sendSuccess(res, 200, 'Settings updated.', { settings: platformSettings });
});

module.exports = {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  getAnalytics,
  broadcastNotification,
  getSettings,
  updateSettings,
};
