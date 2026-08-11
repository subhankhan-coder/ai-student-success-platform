const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    facultyId: { type: String, required: true, unique: true },
    department: { type: String, default: 'General' },
    title: { type: String, default: 'Instructor' },
    coursesTaught: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    officeHours: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Faculty', facultySchema);
