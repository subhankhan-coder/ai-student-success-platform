const { RISK_LEVELS } = require('../config/constants');

const WEIGHTS = { attendance: 0.25, quiz: 0.3, assignment: 0.25, engagement: 0.2 };

/**
 * Rule-based, weighted risk-scoring engine ("AI Risk Prediction").
 * Combines attendance rate, quiz average, assignment completion, and engagement
 * into a single academic-health score, then inverts it into a 0-100 risk score.
 * Deterministic and explainable by design — trivially swappable for a trained
 * model later since the interface (four 0-100 inputs -> score/level/factors) is stable.
 */
const predictRisk = ({ attendanceRate, avgQuizScore, assignmentCompletionRate, engagementScore }) => {
  const factors = {
    attendanceScore: clamp(attendanceRate),
    quizScore: clamp(avgQuizScore),
    assignmentScore: clamp(assignmentCompletionRate),
    engagementScore: clamp(engagementScore),
  };

  const academicHealth =
    factors.attendanceScore * WEIGHTS.attendance +
    factors.quizScore * WEIGHTS.quiz +
    factors.assignmentScore * WEIGHTS.assignment +
    factors.engagementScore * WEIGHTS.engagement;

  const riskScore = Math.round(100 - academicHealth);

  let riskLevel;
  if (riskScore >= 66) riskLevel = RISK_LEVELS.HIGH;
  else if (riskScore >= 33) riskLevel = RISK_LEVELS.MEDIUM;
  else riskLevel = RISK_LEVELS.LOW;

  const recommendations = buildRecommendations(factors, riskLevel);

  return { riskScore, riskLevel, factors, recommendations };
};

function clamp(value) {
  const n = Number(value) || 0;
  return Math.max(0, Math.min(100, n));
}

function buildRecommendations(factors, riskLevel) {
  const recs = [];

  if (factors.attendanceScore < 70) {
    recs.push('Schedule a check-in about attendance barriers and connect with support services if needed.');
  }
  if (factors.quizScore < 70) {
    recs.push('Recommend targeted quiz review sessions or AI Tutor sessions on recent topics.');
  }
  if (factors.assignmentScore < 70) {
    recs.push('Help the student build a catch-up plan for missing or late assignments.');
  }
  if (factors.engagementScore < 70) {
    recs.push('Encourage participation in course discussions and office hours to rebuild engagement.');
  }
  if (riskLevel === RISK_LEVELS.HIGH) {
    recs.unshift('Priority outreach recommended within 48 hours — schedule a 1:1 advising meeting.');
  } else if (riskLevel === RISK_LEVELS.LOW && recs.length === 0) {
    recs.push('Student is on track. Continue regular monitoring.');
  }

  return recs;
}

module.exports = { predictRisk };
