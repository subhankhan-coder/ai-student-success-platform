const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    studentId: { type: String, required: true, unique: true },
    program: { type: String, default: 'General Studies' },
    year: { type: Number, min: 1, max: 6, default: 1 },
    advisor: { type: mongoose.Schema.Types.ObjectId, ref: 'Advisor' },
    enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    gpa: { type: Number, min: 0, max: 4, default: 0 },
    bio: { type: String, maxlength: 500, default: '' },
    skills: [{ type: String }],
    careerGoal: { type: String, default: '' },
    status: { type: String, enum: ['active', 'on-leave', 'graduated', 'withdrawn'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
