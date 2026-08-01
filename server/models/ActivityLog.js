const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  activityType: { 
    type: String, 
    enum: ['problem_solved', 'quiz_completed', 'mock_interview', 'roadmap_task', 'study_session', 'resume_update'], 
    required: true 
  },
  count: { type: Number, default: 1 },
  date: { type: Date, default: Date.now, index: true },
  details: String,
}, { timestamps: true });

// Compound index for counting daily activity per user
activityLogSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
