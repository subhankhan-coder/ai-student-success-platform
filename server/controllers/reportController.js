const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { Student, Course, Performance, RiskPrediction, Attendance } = require('../models');

// @desc  Institution-wide student performance report
// @route GET /api/reports/students
const studentPerformanceReport = asyncHandler(async (req, res) => {
  const students = await Student.find().populate('user', 'name email').populate('enrolledCourses', 'title');
  const performances = await Performance.find();

  const avgByStudent = {};
  performances.forEach((p) => {
    if (!avgByStudent[p.student]) avgByStudent[p.student] = { total: 0, count: 0 };
    avgByStudent[p.student].total += p.progressPercent;
    avgByStudent[p.student].count += 1;
  });

  const rows = students.map((s) => ({
    studentId: s.studentId,
    name: s.user?.name,
    email: s.user?.email,
    program: s.program,
    coursesEnrolled: s.enrolledCourses.length,
    avgProgress: avgByStudent[s._id] ? Math.round(avgByStudent[s._id].total / avgByStudent[s._id].count) : 0,
  }));

  sendSuccess(res, 200, 'Student performance report generated.', { rows, generatedAt: new Date() });
});

// @desc  Institution-wide course enrollment/engagement report
// @route GET /api/reports/courses
const courseReport = asyncHandler(async (req, res) => {
  const courses = await Course.find().populate({ path: 'instructor', populate: { path: 'user', select: 'name' } });
  const rows = courses.map((c) => ({
    code: c.code,
    title: c.title,
    category: c.category,
    instructor: c.instructor?.user?.name || 'Unassigned',
    enrolledCount: c.enrolledCount,
    level: c.level,
  }));
  sendSuccess(res, 200, 'Course report generated.', { rows, generatedAt: new Date() });
});

// @desc  Institution-wide risk report
// @route GET /api/reports/risk
const riskReport = asyncHandler(async (req, res) => {
  const risks = await RiskPrediction.find()
    .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
    .sort({ createdAt: -1 });

  const latestByStudent = {};
  risks.forEach((r) => { if (r.student && !latestByStudent[r.student._id]) latestByStudent[r.student._id] = r; });

  const rows = Object.values(latestByStudent).map((r) => ({
    name: r.student.user?.name,
    studentId: r.student.studentId,
    riskLevel: r.riskLevel,
    riskScore: r.riskScore,
    predictedAt: r.predictedAt,
  }));

  sendSuccess(res, 200, 'Risk report generated.', { rows, generatedAt: new Date() });
});

// @desc  Institution-wide attendance report
// @route GET /api/reports/attendance
const attendanceReport = asyncHandler(async (req, res) => {
  const records = await Attendance.find().populate('course', 'title code');
  const byCourse = {};
  records.forEach((r) => {
    const key = r.course?.title || 'Unknown';
    if (!byCourse[key]) byCourse[key] = { present: 0, absent: 0, late: 0, excused: 0 };
    byCourse[key][r.status] += 1;
  });

  sendSuccess(res, 200, 'Attendance report generated.', {
    rows: Object.entries(byCourse).map(([course, counts]) => ({ course, ...counts })),
    generatedAt: new Date(),
  });
});

module.exports = { studentPerformanceReport, courseReport, riskReport, attendanceReport };
