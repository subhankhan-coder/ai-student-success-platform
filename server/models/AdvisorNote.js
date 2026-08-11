const mongoose = require('mongoose');

const advisorNoteSchema = new mongoose.Schema(
  {
    advisor: { type: mongoose.Schema.Types.ObjectId, ref: 'Advisor', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    note: { type: String, required: true },
    tag: { type: String, enum: ['general', 'academic', 'behavioral', 'financial', 'follow-up'], default: 'general' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdvisorNote', advisorNoteSchema);
