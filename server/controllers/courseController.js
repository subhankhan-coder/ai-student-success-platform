const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Course, Faculty } = require('../models');

// @desc  List all courses (with search/category filter/pagination)
// @route GET /api/courses
const listCourses = asyncHandler(async (req, res) => {
  const { search = '', category = '', level = '', page = 1, limit = 20 } = req.query;

  const query = { isActive: true };
  if (search) query.title = { $regex: search, $options: 'i' };
  if (category) query.category = category;
  if (level) query.level = level;

  const total = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .populate({ path: 'instructor', populate: { path: 'user', select: 'name' } })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .sort({ title: 1 });

  sendSuccess(res, 200, 'Courses fetched.', { courses }, { total, page: Number(page), limit: Number(limit) });
});

// @desc  Get single course detail
// @route GET /api/courses/:id
const getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate({
    path: 'instructor', populate: { path: 'user', select: 'name email' },
  });
  if (!course) throw new ApiError(404, 'Course not found.');
  sendSuccess(res, 200, 'Course fetched.', { course });
});

// @desc  Create a course
// @route POST /api/courses
const createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create(req.body);
  sendSuccess(res, 201, 'Course created.', { course });
});

// @desc  Update a course
// @route PUT /api/courses/:id
const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!course) throw new ApiError(404, 'Course not found.');
  sendSuccess(res, 200, 'Course updated.', { course });
});

// @desc  Delete (deactivate) a course
// @route DELETE /api/courses/:id
const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!course) throw new ApiError(404, 'Course not found.');
  sendSuccess(res, 200, 'Course removed.');
});

module.exports = { listCourses, getCourse, createCourse, updateCourse, deleteCourse };
