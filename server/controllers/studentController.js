const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const {
  Student, Course, Assignment, Attendance, Performance, RiskPrediction, Certificate, StudyPlan,
} = require('../models');

const getStudentProfile = async (userId) => {
  const student = await Student.findOne({ user: userId })
    .populate('enrolledCourses')
    .populate({ path: 'advisor', populate: { path: 'user', select: 'name email' } });
  if (!student) throw new ApiError(404, 'Student profile not found.');
  return student;
};

// @desc  Aggregated dashboard overview for the logged-in student
// @route GET /api/students/dashboard
const getDashboardOverview = asyncHandler(async (req, res) => {
  const student = await getStudentProfile(req.user._id);

  const [performances, attendanceRecords, assignments, risk, certificates] = await Promise.all([
    Performance.find({ student: student._id }).populate('course', 'title code'),
    Attendance.find({ student: student._id }),
    Assignment.find({ course: { $in: student.enrolledCourses.map((c) => c._id) } }),
    RiskPrediction.findOne({ student: student._id }).sort({ createdAt: -1 }),
    Certificate.countDocuments({ student: student._id }),
  ]);

  const presentCount = attendanceRecords.filter((a) => a.status === 'present').length;
  const attendanceRate = attendanceRecords.length ? Math.round((presentCount / attendanceRecords.length) * 100) : 0;

  const upcomingAssignments = assignments
    .filter((a) => new Date(a.dueDate) >= new Date())
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5)
    .map((a) => ({ id: a._id, title: a.title, dueDate: a.dueDate, course: a.course }));

  const avgProgress = performances.length
    ? Math.round(performances.reduce((sum, p) => sum + p.progressPercent, 0) / performances.length)
    : 0;

  sendSuccess(res, 200, 'Dashboard overview fetched.', {
    student: { name: req.user.name, studentId: student.studentId, program: student.program, gpa: student.gpa },
    stats: {
      enrolledCourses: student.enrolledCourses.length,
      attendanceRate,
      avgProgress,
      certificates,
      riskLevel: risk?.riskLevel || 'low',
      riskScore: risk?.riskScore || 0,
    },
    upcomingAssignments,
    performances,
  });
});

// @desc  Student performance across all courses (quizzes, exams, grades)
// @route GET /api/students/performance
const getMyPerformance = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) throw new ApiError(404, 'Student profile not found.');
  const performances = await Performance.find({ student: student._id }).populate('course', 'title code category');
  sendSuccess(res, 200, 'Performance fetched.', { performances });
});

// @desc  Student attendance across courses
// @route GET /api/students/attendance
const getMyAttendance = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) throw new ApiError(404, 'Student profile not found.');
  const records = await Attendance.find({ student: student._id }).populate('course', 'title code').sort({ date: -1 });

  const total = records.length;
  const present = records.filter((r) => r.status === 'present').length;
  const late = records.filter((r) => r.status === 'late').length;
  const absent = records.filter((r) => r.status === 'absent').length;

  sendSuccess(res, 200, 'Attendance fetched.', {
    records,
    summary: { total, present, late, absent, rate: total ? Math.round((present / total) * 100) : 0 },
  });
});

// @desc  Student assignments (across enrolled courses) with submission status
// @route GET /api/students/assignments
const getMyAssignments = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) throw new ApiError(404, 'Student profile not found.');

  const assignments = await Assignment.find({ course: { $in: student.enrolledCourses } }).populate('course', 'title code');

  const mapped = assignments.map((a) => {
    const submission = a.submissions.find((s) => String(s.student) === String(student._id));
    return {
      id: a._id,
      title: a.title,
      description: a.description,
      dueDate: a.dueDate,
      maxScore: a.maxScore,
      course: a.course,
      status: submission?.status || 'pending',
      score: submission?.score ?? null,
      feedback: submission?.feedback || '',
    };
  });

  sendSuccess(res, 200, 'Assignments fetched.', { assignments: mapped });
});

// @desc  Courses the student is enrolled in
// @route GET /api/students/courses
const getMyCourses = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id }).populate({
    path: 'enrolledCourses',
    populate: { path: 'instructor', populate: { path: 'user', select: 'name' } },
  });
  if (!student) throw new ApiError(404, 'Student profile not found.');
  sendSuccess(res, 200, 'Courses fetched.', { courses: student.enrolledCourses });
});

// @desc  Enroll the student in a course
// @route POST /api/students/courses/:courseId/enroll
const enrollInCourse = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) throw new ApiError(404, 'Student profile not found.');

  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError(404, 'Course not found.');

  if (student.enrolledCourses.some((id) => String(id) === String(course._id))) {
    throw new ApiError(409, 'Already enrolled in this course.');
  }

  student.enrolledCourses.push(course._id);
  await student.save();
  course.enrolledCount += 1;
  await course.save();

  sendSuccess(res, 200, `Enrolled in ${course.title}.`, { courseId: course._id });
});

// @desc  Certificates earned by the student
// @route GET /api/students/certificates
const getMyCertificates = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) throw new ApiError(404, 'Student profile not found.');
  const certificates = await Certificate.find({ student: student._id }).populate('course', 'title code');
  sendSuccess(res, 200, 'Certificates fetched.', { certificates });
});

// @desc  Latest risk prediction for the logged-in student
// @route GET /api/students/risk
const getMyRisk = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) throw new ApiError(404, 'Student profile not found.');
  const risk = await RiskPrediction.findOne({ student: student._id }).sort({ createdAt: -1 });
  sendSuccess(res, 200, 'Risk prediction fetched.', { risk });
});

module.exports = {
  getDashboardOverview,
  getMyPerformance,
  getMyAttendance,
  getMyAssignments,
  getMyCourses,
  enrollInCourse,
  getMyCertificates,
  getMyRisk,
};
