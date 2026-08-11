import api from './api';

const aiService = {
  tutor: (message, history) => api.post('/ai/tutor', { message, history }).then((r) => r.data),
  resumeReview: (resumeText, targetRole) => api.post('/ai/resume-review', { resumeText, targetRole }).then((r) => r.data),
  learningRecommendations: (topic) => api.post('/ai/learning-recommendations', { topic }).then((r) => r.data),
  careerGuidance: (interests, skills) => api.post('/ai/career-guidance', { interests, skills }).then((r) => r.data),
  skillGap: (currentSkills, targetRole) => api.post('/ai/skill-gap', { currentSkills, targetRole }).then((r) => r.data),
  learningRoadmap: (subject) => api.post('/ai/learning-roadmap', { subject }).then((r) => r.data),
  explainConcept: (concept, level) => api.post('/ai/explain-concept', { concept, level }).then((r) => r.data),
  assignmentHelp: (question) => api.post('/ai/assignment-help', { question }).then((r) => r.data),
  examPrep: (subject, examDate) => api.post('/ai/exam-prep', { subject, examDate }).then((r) => r.data),
  quizGenerator: (topic, count) => api.post('/ai/quiz-generator', { topic, count }).then((r) => r.data),
};

export default aiService;
