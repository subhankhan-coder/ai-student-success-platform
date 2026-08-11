const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Faculty, Course, Assignment, Attendance, Performance, Student } = require('../models');

const getFacultyProfile = async (userId) => {
  const faculty = await Faculty.findOne({ user: userId });
  if (!faculty) throw new ApiError(404, 'Faculty profile not found.');
  return faculty;
};

// @desc  Courses taught with aggregate performance
// @route GET /api/faculty/courses
const getCoursePerformance = asyncHandler(async (req, res) => {
  const faculty = await getFacultyProfile(req.user._id);
  const courses = await Course.find({ instructor: faculty._id });

  const data = await Promise.all(
    courses.map(async (course) => {
      const performances = await Performance.find({ course: course._id });
      const avgProgress = performances.length
        ? Math.round(performances.reduce((s, p) => s + p.progressPercent, 0) / performances.length)
        : 0;
      return { course, enrolledCount: course.enrolledCount, avgProgress, studentsTracked: performances.length };
    })
  );

  sendSuccess(res, 200, 'Course performance fetched.', { courses: data });
});

// @desc  Roster + performance for a specific course
// @route GET /api/faculty/courses/:courseId/students
const getStudentPerformance = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new ApiError(404, 'Course not found.');

  const students = await Student.find({ enrolledCourses: course._id }).populate('user', 'name email avatar');
  const performances = await Performance.find({ course: course._id });
  const perfByStudent = Object.fromEntries(performances.map((p) => [String(p.student), p]));

  const roster = students.map((s) => ({
    student: { id: s._id, name: s.user.name, email: s.user.email, studentId: s.studentId },
    performance: perfByStudent[String(s._id)] || null,
  }));

  sendSuccess(res, 200, 'Student performance fetched.', { roster });
});

// @desc  Attendance report for a course
// @route GET /api/faculty/courses/:courseId/attendance
const getAttendanceReports = asyncHandler(async (req, res) => {
  const records = await Attendance.find({ course: req.params.courseId }).populate({
    path: 'student', populate: { path: 'user', select: 'name' },
  }).sort({ date: -1 });

  sendSuccess(res, 200, 'Attendance report fetched.', { records });
});

// @desc  Mark / upsert attendance for a student in a course
// @route POST /api/faculty/attendance
const markAttendance = asyncHandler(async (req, res) => {
  const { student, course, date, status } = req.body;
  if (!student || !course || !date || !status) throw new ApiError(400, 'Student, course, date and status are required.');

  const record = await Attendance.findOneAndUpdate(
    { student, course, date: new Date(date) },
    { student, course, date: new Date(date), status },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  sendSuccess(res, 200, 'Attendance recorded.', { record });
});

// @desc  Assignment report for a course
// @route GET /api/faculty/courses/:courseId/assignments
const getAssignmentReports = asyncHandler(async (req, res) => {
  const assignments = await Assignment.find({ course: req.params.courseId }).populate({
    path: 'submissions.student', populate: { path: 'user', select: 'name' },
  });
  sendSuccess(res, 200, 'Assignment report fetched.', { assignments });
});

// @desc  Grade a submission
// @route PUT /api/faculty/assignments/:assignmentId/grade
const gradeAssignment = asyncHandler(async (req, res) => {
  const { studentId, score, feedback } = req.body;
  const assignment = await Assignment.findById(req.params.assignmentId);
  if (!assignment) throw new ApiError(404, 'Assignment not found.');

  const submission = assignment.submissions.find((s) => String(s.student) === String(studentId));
  if (submission) {
    submission.score = score;
    submission.feedback = feedback || '';
    submission.status = 'graded';
  } else {
    assignment.submissions.push({ student: studentId, score, feedback, status: 'graded', submittedAt: new Date() });
  }

  await assignment.save();
  sendSuccess(res, 200, 'Submission graded.', { assignment });
});

// @desc  Grade distribution analytics for a course
// @route GET /api/faculty/courses/:courseId/grade-analytics
const getGradeAnalytics = asyncHandler(async (req, res) => {
  const performances = await Performance.find({ course: req.params.courseId });

  const buckets = { 'A (90-100)': 0, 'B (80-89)': 0, 'C (70-79)': 0, 'D (60-69)': 0, 'F (<60)': 0 };
  performances.forEach((p) => {
    const avg = p.progressPercent;
    if (avg >= 90) buckets['A (90-100)'] += 1;
    else if (avg >= 80) buckets['B (80-89)'] += 1;
    else if (avg >= 70) buckets['C (70-79)'] += 1;
    else if (avg >= 60) buckets['D (60-69)'] += 1;
    else buckets['F (<60)'] += 1;
  });

  sendSuccess(res, 200, 'Grade analytics fetched.', {
    distribution: Object.entries(buckets).map(([grade, count]) => ({ grade, count })),
  });
});

module.exports = {
  getCoursePerformance,
  getStudentPerformance,
  getAttendanceReports,
  markAttendance,
  getAssignmentReports,
  gradeAssignment,
  getGradeAnalytics,
};
