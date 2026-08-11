const mongoose = require('mongoose');

const advisorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    advisorId: { type: String, required: true, unique: true },
    department: { type: String, default: 'General Advising' },
    assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    maxCaseload: { type: Number, default: 150 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Advisor', advisorSchema);
