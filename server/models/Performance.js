const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema(
  { title: String, score: Number, maxScore: Number, date: { type: Date, default: Date.now } },
  { _id: false }
);

const performanceSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    quizScores: [scoreSchema],
    examScores: [scoreSchema],
    assignmentCompletionRate: { type: Number, min: 0, max: 100, default: 0 },
    engagementScore: { type: Number, min: 0, max: 100, default: 0 },
    overallGrade: { type: String, default: 'N/A' },
    progressPercent: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true }
);

performanceSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Performance', performanceSchema);
