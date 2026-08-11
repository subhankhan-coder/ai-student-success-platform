const mongoose = require('mongoose');
const { RISK_LEVELS } = require('../config/constants');

const riskPredictionSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    riskLevel: { type: String, enum: Object.values(RISK_LEVELS), required: true },
    factors: {
      attendanceScore: { type: Number, default: 0 },
      quizScore: { type: Number, default: 0 },
      assignmentScore: { type: Number, default: 0 },
      engagementScore: { type: Number, default: 0 },
    },
    recommendations: [{ type: String }],
    predictedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RiskPrediction', riskPredictionSchema);
