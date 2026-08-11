const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const aiService = require('../services/aiService');
const { Student } = require('../models');

const respond = async (res, { system, prompt, mockFallback }) => {
  const { text, source } = await aiService.complete({ system, prompt, mockFallback });
  sendSuccess(res, 200, 'AI response generated.', { result: text, source });
};

// @desc  AI Tutor — free-form Q&A chat
// @route POST /api/ai/tutor
const tutor = asyncHandler(async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message) throw new ApiError(400, 'A message is required.');

  const context = history.slice(-6).map((h) => `${h.role}: ${h.content}`).join('\n');

  await respond(res, {
    system: 'You are a patient, encouraging AI Tutor for a college student. Explain clearly, use short paragraphs or bullet points, and check understanding.',
    prompt: `${context ? `Conversation so far:\n${context}\n\n` : ''}Student asks: ${message}`,
    mockFallback: () =>
      `Great question about "${message}". Here's a quick breakdown:\n\n1. Start with the core definition and why it matters.\n2. Work through a simple example step by step.\n3. Try a practice problem on your own, then check your reasoning.\n\n(This is a sample AI Tutor response — connect an OpenAI API key in the server .env to enable live AI answers.)`,
  });
});

// @desc  AI Resume Review — feedback on pasted resume text
// @route POST /api/ai/resume-review
const resumeReview = asyncHandler(async (req, res) => {
  const { resumeText, targetRole = '' } = req.body;
  if (!resumeText) throw new ApiError(400, 'Resume text is required.');

  await respond(res, {
    system: 'You are an expert career coach reviewing student resumes. Give specific, constructive feedback organized into Strengths, Improvements, and Formatting Tips.',
    prompt: `Target role: ${targetRole || 'general internship/entry-level role'}.\n\nResume:\n${resumeText}`,
    mockFallback: () =>
      'Strengths:\n- Clear structure with relevant sections.\n\nImprovements:\n- Quantify achievements with numbers/results.\n- Tailor the summary to your target role.\n- Add relevant coursework and projects.\n\nFormatting Tips:\n- Keep to one page, use consistent bullet styles.\n\n(Sample AI Resume Review — add an OpenAI API key for personalized live feedback.)',
  });
});

// @desc  AI Learning Recommendations — suggest resources based on a topic/course
// @route POST /api/ai/learning-recommendations
const learningRecommendations = asyncHandler(async (req, res) => {
  const { topic } = req.body;
  if (!topic) throw new ApiError(400, 'Topic is required.');

  await respond(res, {
    system: 'You are a learning resource curator. Suggest 5 varied, high-quality learning resources (mix of articles, videos, practice) as a short bullet list.',
    prompt: `Recommend learning resources for: ${topic}`,
    mockFallback: () =>
      [
        `Foundational reading: "${topic} fundamentals" overview article.`,
        `Video walkthrough covering ${topic} core concepts (30-45 min).`,
        `Interactive practice exercises for ${topic}.`,
        `Community forum / Q&A thread to see common ${topic} pitfalls.`,
        `Project-based tutorial applying ${topic} to a small real project.`,
      ].join('\n'),
  });
});

// @desc  AI Career Guidance — suggest career paths based on interests/skills
// @route POST /api/ai/career-guidance
const careerGuidance = asyncHandler(async (req, res) => {
  const { interests = '', skills = '' } = req.body;

  await respond(res, {
    system: 'You are a career advisor for college students. Suggest 3 realistic career paths with a one-line rationale for each, then one concrete next step.',
    prompt: `Interests: ${interests || 'not specified'}. Current skills: ${skills || 'not specified'}.`,
    mockFallback: () =>
      'Based on general profiles, consider:\n1. Data Analyst — strong fit if you enjoy working with numbers and finding patterns.\n2. Software Developer — good fit if you enjoy building and problem-solving.\n3. Product/Project Coordinator — good fit if you enjoy organizing and cross-team communication.\n\nNext step: Complete one guided project in your top-choice area and add it to your portfolio.\n\n(Sample AI Career Guidance — connect an OpenAI API key for personalized guidance.)',
  });
});

// @desc  AI Skill Gap Analysis — compare current skills vs target role
// @route POST /api/ai/skill-gap
const skillGapAnalysis = asyncHandler(async (req, res) => {
  const { currentSkills = '', targetRole } = req.body;
  if (!targetRole) throw new ApiError(400, 'Target role is required.');

  await respond(res, {
    system: 'You are a skills advisor. List the top 5 skills required for the target role, mark which the student already has, and list the top gaps to close first.',
    prompt: `Target role: ${targetRole}. Current skills: ${currentSkills || 'none listed'}.`,
    mockFallback: () =>
      `Top skills typically required for ${targetRole}:\n1. Core technical fundamentals\n2. Relevant tools/software proficiency\n3. Problem-solving / analytical thinking\n4. Communication & collaboration\n5. Project/portfolio experience\n\nPriority gaps to close: hands-on projects and tool proficiency.\n\n(Sample AI Skill Gap Analysis — connect an OpenAI API key for a tailored breakdown.)`,
  });
});

// @desc  AI Learning Roadmap — generate a step-by-step roadmap for a subject
// @route POST /api/ai/learning-roadmap
const learningRoadmap = asyncHandler(async (req, res) => {
  const { subject } = req.body;
  if (!subject) throw new ApiError(400, 'Subject is required.');

  await respond(res, {
    system: 'You are a curriculum designer. Produce a milestone-based learning roadmap with 5-6 stages, each with a short description.',
    prompt: `Create a learning roadmap for: ${subject}`,
    mockFallback: () =>
      [
        `Stage 1 — Foundations: core syntax/concepts of ${subject}.`,
        'Stage 2 — Guided practice: small structured exercises.',
        'Stage 3 — Intermediate concepts and common patterns.',
        'Stage 4 — Build a real mini-project applying what you\'ve learned.',
        'Stage 5 — Advanced topics and best practices.',
        'Stage 6 — Portfolio project + peer/instructor review.',
      ].join('\n'),
  });
});

// @desc  AI Concept Explanation — explain a difficult concept simply
// @route POST /api/ai/explain-concept
const explainConcept = asyncHandler(async (req, res) => {
  const { concept, level = 'beginner' } = req.body;
  if (!concept) throw new ApiError(400, 'Concept is required.');

  await respond(res, {
    system: `Explain concepts clearly for a ${level} learner using an analogy plus a short example.`,
    prompt: `Explain: ${concept}`,
    mockFallback: () =>
      `Here's a ${level}-friendly explanation of "${concept}":\n\nThink of it like a familiar everyday process — break it into small steps, and each step builds on the last. A simple example: apply the concept to a small, concrete case first, then generalize.\n\n(Sample AI explanation — connect an OpenAI API key for a tailored, in-depth explanation.)`,
  });
});

// @desc  AI Assignment Help — hints without giving away full answers
// @route POST /api/ai/assignment-help
const assignmentHelp = asyncHandler(async (req, res) => {
  const { question } = req.body;
  if (!question) throw new ApiError(400, 'Question is required.');

  await respond(res, {
    system: 'You are a tutor helping with an assignment. Give guiding hints and a strategy, but do not just hand over a complete final answer — help the student learn.',
    prompt: `Assignment question: ${question}`,
    mockFallback: () =>
      'Here\'s a strategy to approach this:\n1. Identify exactly what is being asked and any given constraints.\n2. Break the problem into smaller sub-steps.\n3. Solve the simplest sub-step first and check it makes sense.\n4. Build up to the full answer, verifying each step.\n\n(Sample AI Assignment Help — connect an OpenAI API key for question-specific hints.)',
  });
});

// @desc  AI Exam Preparation — generate a study/review plan for an exam
// @route POST /api/ai/exam-prep
const examPrep = asyncHandler(async (req, res) => {
  const { subject, examDate } = req.body;
  if (!subject) throw new ApiError(400, 'Subject is required.');

  await respond(res, {
    system: 'You are an exam-prep coach. Produce a focused review plan with key topics to prioritize and a short practice strategy.',
    prompt: `Subject: ${subject}. Exam date: ${examDate || 'not specified'}.`,
    mockFallback: () =>
      `Exam prep plan for ${subject}:\n1. List and rank topics by weight/frequency in past material.\n2. Spend 60% of remaining time on your two weakest topics.\n3. Do timed practice questions to simulate exam conditions.\n4. Review mistakes and create a "common errors" cheat sheet.\n5. Do a final light review the day before — no new topics.\n\n(Sample AI Exam Preparation plan — connect an OpenAI API key for a tailored plan.)`,
  });
});

// @desc  AI Quiz Generator — generate practice quiz questions on a topic
// @route POST /api/ai/quiz-generator
const quizGenerator = asyncHandler(async (req, res) => {
  const { topic, count = 5 } = req.body;
  if (!topic) throw new ApiError(400, 'Topic is required.');

  const { text, source } = await aiService.complete({
    system: 'You generate multiple-choice practice quizzes. Return strictly as numbered questions, each followed by 4 lettered options (A-D), then a line "Answer: X".',
    prompt: `Create ${count} multiple-choice questions about: ${topic}`,
    mockFallback: () =>
      Array.from({ length: Number(count) || 5 })
        .map((_, i) => `${i + 1}. Sample question ${i + 1} about ${topic}?\nA. Option A\nB. Option B\nC. Option C\nD. Option D\nAnswer: A`)
        .join('\n\n'),
  });

  sendSuccess(res, 200, 'Quiz generated.', { result: text, source });
});

module.exports = {
  tutor,
  resumeReview,
  learningRecommendations,
  careerGuidance,
  skillGapAnalysis,
  learningRoadmap,
  explainConcept,
  assignmentHelp,
  examPrep,
  quizGenerator,
};
