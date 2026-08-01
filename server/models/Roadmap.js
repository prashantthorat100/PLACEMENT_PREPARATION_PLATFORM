const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, unique: true },
  targetRole: { type: String, required: true },
  targetCompany: { type: String, required: true },
  progress: { type: Number, default: 0 },
  phases: [{
    title: { type: String, required: true },
    status: { type: String, enum: ['locked', 'unlocked', 'completed'], default: 'locked' },
    estimatedWeeks: { type: Number, default: 2 },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    resources: [{
      name: String,
      url: String,
      type: { type: String, enum: ['video', 'article', 'documentation', 'course'], default: 'video' }
    }],
    problems: [{
      name: String,
      difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
      url: String,
      completed: { type: Boolean, default: false }
    }],
    completed: { type: Boolean, default: false }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Roadmap', roadmapSchema);
