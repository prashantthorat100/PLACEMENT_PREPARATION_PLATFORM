const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  rollNumber: { type: String, unique: true, sparse: true },
  branch: { type: String, enum: ['CSE','IT','ECE','EEE','ME','CE','AIDS','AIML','DS','Cyber','Cloud','Other'] },
  year: { type: Number, enum: [1, 2, 3, 4] },
  section: String,
  cgpa: { type: Number, min: 0, max: 10, default: 0 },
  backlogs: { type: Number, default: 0 },
  phone: String,
  city: String,
  state: String,
  college: String,
  bio: String,
  linkedIn: String,
  github: String,
  portfolio: String,
  skills: [{ name: String, level: { type: String, enum: ['Beginner','Intermediate','Advanced'] } }],
  profileCompletion: { type: Number, default: 0 },
  resumeUrl: String,
  resumeScore: { type: Number, default: 0 },

  // Gamification
  xp: { type: Number, default: 0 },
  coins: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  streak: { type: Number, default: 0 },
  lastActiveDate: Date,
  badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],

  // Stats
  codingStats: {
    solved: { type: Number, default: 0 },
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
  },
  aptitudeStats: {
    attempted: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
  },
  mockInterviewsDone: { type: Number, default: 0 },
  placementReadiness: { type: Number, default: 0 },

  targetRoles: [String],
  targetCompanies: [String],
  activeRoadmap: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
