const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const {
  Advisor, Student, Attendance, Performance, RiskPrediction, AdvisorNote, Meeting,
} = require('../models');
const { predictRisk } = require('../services/riskService');
const { notify } = require('../services/notificationService');

const getAdvisorProfile = async (userId) => {
  const advisor = await Advisor.findOne({ user: userId });
  if (!advisor) throw new ApiError(404, 'Advisor profile not found.');
  return advisor;
};

// @desc  List all students assigned to this advisor, with search & filters
// @route GET /api/advisors/students
const getStudentList = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const { search = '', risk = '', program = '', page = 1, limit = 20 } = req.query;

  let query = Student.find({ advisor: advisor._id }).populate('user', 'name email phone avatar').populate('enrolledCourses', 'title code');

  const students = await query;
  let filtered = students;

  if (search) {
    const term = search.toLowerCase();
    filtered = filtered.filter(
      (s) => s.user.name.toLowerCase().includes(term) || s.user.email.toLowerCase().includes(term) || s.studentId.toLowerCase().includes(term)
    );
  }
  if (program) {
    filtered = filtered.filter((s) => s.program === program);
  }

  const risks = await RiskPrediction.find({ student: { $in: filtered.map((s) => s._id) } }).sort({ createdAt: -1 });
  const riskByStudent = {};
  risks.forEach((r) => {
    if (!riskByStudent[r.student]) riskByStudent[r.student] = r;
  });

  let result = filtered.map((s) => ({ ...s.toObject(), risk: riskByStudent[s._id] || null }));

  if (risk) {
    result = result.filter((s) => s.risk?.riskLevel === risk);
  }

  const start = (Number(page) - 1) * Number(limit);
  const paginated = result.slice(start, start + Number(limit));

  sendSuccess(res, 200, 'Student list fetched.', { students: paginated }, { total: result.length, page: Number(page), limit: Number(limit) });
});

// @desc  Full detail for a single student (advisor view)
// @route GET /api/advisors/students/:studentId
const getStudentDetail = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId)
    .populate('user', 'name email phone avatar')
    .populate('enrolledCourses', 'title code category');
  if (!student) throw new ApiError(404, 'Student not found.');

  const [attendance, performance, risk, notes] = await Promise.all([
    Attendance.find({ student: student._id }),
    Performance.find({ student: student._id }).populate('course', 'title code'),
    RiskPrediction.findOne({ student: student._id }).sort({ createdAt: -1 }),
    AdvisorNote.find({ student: student._id }).sort({ createdAt: -1 }),
  ]);

  const present = attendance.filter((a) => a.status === 'present').length;
  const attendanceRate = attendance.length ? Math.round((present / attendance.length) * 100) : 0;

  sendSuccess(res, 200, 'Student detail fetched.', { student, attendanceRate, performance, risk, notes });
});

// @desc  Risk predictions for all of an advisor's students (recompute on demand)
// @route GET /api/advisors/risk-predictions
const getRiskPredictions = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const students = await Student.find({ advisor: advisor._id }).populate('user', 'name email');

  const results = [];
  for (const student of students) {
    const [attendance, performance] = await Promise.all([
      Attendance.find({ student: student._id }),
      Performance.find({ student: student._id }),
    ]);

    const present = attendance.filter((a) => a.status === 'present').length;
    const attendanceRate = attendance.length ? (present / attendance.length) * 100 : 100;

    const allQuiz = performance.flatMap((p) => p.quizScores);
    const avgQuizScore = allQuiz.length
      ? (allQuiz.reduce((sum, q) => sum + (q.score / (q.maxScore || 100)) * 100, 0) / allQuiz.length)
      : 100;

    const assignmentCompletionRate = performance.length
      ? performance.reduce((sum, p) => sum + p.assignmentCompletionRate, 0) / performance.length
      : 100;

    const engagementScore = performance.length
      ? performance.reduce((sum, p) => sum + p.engagementScore, 0) / performance.length
      : 100;

    const prediction = predictRisk({ attendanceRate, avgQuizScore, assignmentCompletionRate, engagementScore });

    const saved = await RiskPrediction.findOneAndUpdate(
      { student: student._id },
      { student: student._id, ...prediction, predictedAt: new Date() },
      { upsert: true, new: true }
    );

    if (prediction.riskLevel === 'high') {
      await notify({
        user: req.user._id,
        title: 'High-risk student identified',
        message: `${student.user.name} is now flagged as high risk (score ${prediction.riskScore}).`,
        type: 'risk',
        link: `/advisor/students/${student._id}`,
      });
    }

    results.push({ student: { id: student._id, name: student.user.name, studentId: student.studentId }, ...saved.toObject() });
  }

  sendSuccess(res, 200, 'Risk predictions computed.', { predictions: results });
});

// @desc  Aggregated performance analytics across advisor's caseload
// @route GET /api/advisors/analytics/performance
const getPerformanceAnalytics = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const students = await Student.find({ advisor: advisor._id });
  const performances = await Performance.find({ student: { $in: students.map((s) => s._id) } }).populate('course', 'title category');

  const byCourse = {};
  performances.forEach((p) => {
    const key = p.course?.title || 'Unknown';
    if (!byCourse[key]) byCourse[key] = { course: key, count: 0, totalProgress: 0 };
    byCourse[key].count += 1;
    byCourse[key].totalProgress += p.progressPercent;
  });

  const chartData = Object.values(byCourse).map((c) => ({ course: c.course, avgProgress: Math.round(c.totalProgress / c.count) }));

  sendSuccess(res, 200, 'Performance analytics fetched.', { chartData });
});

// @desc  Aggregated attendance analytics across advisor's caseload
// @route GET /api/advisors/analytics/attendance
const getAttendanceAnalytics = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const students = await Student.find({ advisor: advisor._id });
  const records = await Attendance.find({ student: { $in: students.map((s) => s._id) } });

  const byStatus = { present: 0, absent: 0, late: 0, excused: 0 };
  records.forEach((r) => { byStatus[r.status] = (byStatus[r.status] || 0) + 1; });

  sendSuccess(res, 200, 'Attendance analytics fetched.', {
    chartData: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
  });
});

// @desc  Create an advisor note for a student
// @route POST /api/advisors/notes
const createNote = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const { student, note, tag } = req.body;
  if (!student || !note) throw new ApiError(400, 'Student and note text are required.');
  const created = await AdvisorNote.create({ advisor: advisor._id, student, note, tag });
  sendSuccess(res, 201, 'Note added.', { note: created });
});

// @desc  List notes for a student
// @route GET /api/advisors/notes/:studentId
const getNotes = asyncHandler(async (req, res) => {
  const notes = await AdvisorNote.find({ student: req.params.studentId }).sort({ createdAt: -1 });
  sendSuccess(res, 200, 'Notes fetched.', { notes });
});

// @desc  Schedule a meeting with a student
// @route POST /api/advisors/meetings
const scheduleMeeting = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const { student, subject, scheduledAt, duration } = req.body;
  if (!student || !subject || !scheduledAt) throw new ApiError(400, 'Student, subject, and time are required.');

  const meeting = await Meeting.create({ advisor: advisor._id, student, subject, scheduledAt, duration });

  const studentDoc = await Student.findById(student);
  if (studentDoc) {
    await notify({
      user: studentDoc.user,
      title: 'New advising meeting scheduled',
      message: `${subject} on ${new Date(scheduledAt).toLocaleString()}`,
      type: 'info',
      link: '/student/notifications',
    });
  }

  sendSuccess(res, 201, 'Meeting scheduled.', { meeting });
});

// @desc  List meetings for this advisor
// @route GET /api/advisors/meetings
const getMeetings = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const meetings = await Meeting.find({ advisor: advisor._id })
    .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
    .sort({ scheduledAt: 1 });
  sendSuccess(res, 200, 'Meetings fetched.', { meetings });
});

// @desc  Update a meeting (status/notes)
// @route PUT /api/advisors/meetings/:id
const updateMeeting = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!meeting) throw new ApiError(404, 'Meeting not found.');
  sendSuccess(res, 200, 'Meeting updated.', { meeting });
});

// @desc  Summary report for advisor's caseload
// @route GET /api/advisors/reports
const getReports = asyncHandler(async (req, res) => {
  const advisor = await getAdvisorProfile(req.user._id);
  const students = await Student.find({ advisor: advisor._id });
  const risks = await RiskPrediction.find({ student: { $in: students.map((s) => s._id) } }).sort({ createdAt: -1 });

  const latestByStudent = {};
  risks.forEach((r) => { if (!latestByStudent[r.student]) latestByStudent[r.student] = r; });

  const counts = { low: 0, medium: 0, high: 0 };
  Object.values(latestByStudent).forEach((r) => { counts[r.riskLevel] += 1; });

  sendSuccess(res, 200, 'Report generated.', {
    totalStudents: students.length,
    riskBreakdown: counts,
    generatedAt: new Date(),
  });
});

module.exports = {
  getStudentList,
  getStudentDetail,
  getRiskPredictions,
  getPerformanceAnalytics,
  getAttendanceAnalytics,
  createNote,
  getNotes,
  scheduleMeeting,
  getMeetings,
  updateMeeting,
  getReports,
};
