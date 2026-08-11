const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: { type: String, required: true },
    description: { type: String, default: '' },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    durationWeeks: { type: Number, default: 8 },
    credits: { type: Number, default: 3 },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
    thumbnail: { type: String, default: '' },
    syllabus: [{ week: Number, topic: String }],
    enrolledCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
