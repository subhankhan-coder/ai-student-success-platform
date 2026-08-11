const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { StudyPlan, Student, Performance } = require('../models');
const aiService = require('../services/aiService');

const getStudent = async (userId) => {
  const student = await Student.findOne({ user: userId }).populate('enrolledCourses', 'title');
  if (!student) throw new ApiError(404, 'Student profile not found.');
  return student;
};

// @desc  List study plans for the logged-in student
// @route GET /api/study-plans
const listPlans = asyncHandler(async (req, res) => {
  const student = await getStudent(req.user._id);
  const plans = await StudyPlan.find({ student: student._id }).sort({ createdAt: -1 });
  sendSuccess(res, 200, 'Study plans fetched.', { plans });
});

// @desc  Create a manual study plan
// @route POST /api/study-plans
const createPlan = asyncHandler(async (req, res) => {
  const student = await getStudent(req.user._id);
  const { title, goals, tasks } = req.body;
  const plan = await StudyPlan.create({ student: student._id, title, goals, tasks });
  sendSuccess(res, 201, 'Study plan created.', { plan });
});

// @desc  Update a study plan (edit tasks, toggle completion)
// @route PUT /api/study-plans/:id
const updatePlan = asyncHandler(async (req, res) => {
  const plan = await StudyPlan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!plan) throw new ApiError(404, 'Study plan not found.');
  sendSuccess(res, 200, 'Study plan updated.', { plan });
});

// @desc  Delete a study plan
// @route DELETE /api/study-plans/:id
const deletePlan = asyncHandler(async (req, res) => {
  const plan = await StudyPlan.findByIdAndDelete(req.params.id);
  if (!plan) throw new ApiError(404, 'Study plan not found.');
  sendSuccess(res, 200, 'Study plan deleted.');
});

// @desc  Generate an AI-powered weekly study plan from current performance
// @route POST /api/study-plans/ai-generate
const generateAIPlan = asyncHandler(async (req, res) => {
  const student = await getStudent(req.user._id);
  const performances = await Performance.find({ student: student._id }).populate('course', 'title');

  const weakest = [...performances].sort((a, b) => a.progressPercent - b.progressPercent).slice(0, 3);
  const courseNames = student.enrolledCourses.map((c) => c.title).join(', ') || 'their enrolled courses';

  const { text, source } = await aiService.complete({
    system: 'You are an academic success coach. Produce a concise, encouraging weekly study plan as a short bullet list.',
    prompt: `Student is enrolled in: ${courseNames}. Weakest areas: ${weakest.map((w) => `${w.course?.title} (${w.progressPercent}% progress)`).join(', ') || 'none identified yet'}. Create a 5-7 item weekly study plan with specific, actionable tasks.`,
    mockFallback: () =>
      [
        `Review core concepts for ${weakest[0]?.course?.title || courseNames.split(',')[0]} — 45 min, 3x this week.`,
        'Complete two practice quizzes on recent topics and review incorrect answers.',
        'Attend or watch a recorded office-hours session for your lowest-progress course.',
        'Spend 30 minutes daily on flashcard review for key terminology.',
        'Submit all outstanding assignments at least one day before their due dates.',
        'Schedule a check-in with your advisor if attendance or scores have dropped.',
        'Reflect for 10 minutes at week\'s end on what worked and adjust next week\'s plan.',
      ].join('\n'),
  });

  const tasks = text
    .split('\n')
    .map((line) => line.replace(/^[-•\d.)\s]+/, '').trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((title) => ({ title, priority: 'medium', completed: false }));

  const plan = await StudyPlan.create({
    student: student._id,
    title: `AI Study Plan — Week of ${new Date().toLocaleDateString()}`,
    goals: weakest.map((w) => `Improve performance in ${w.course?.title}`),
    tasks,
    aiGenerated: true,
  });

  sendSuccess(res, 201, 'AI study plan generated.', { plan, aiSource: source });
});

module.exports = { listPlans, createPlan, updatePlan, deletePlan, generateAIPlan };
