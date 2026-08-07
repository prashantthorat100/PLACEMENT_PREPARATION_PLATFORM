const mongoose = require('mongoose');

const activityEntrySchema = new mongoose.Schema({
  date:  { type: String, required: true }, // 'YYYY-MM-DD'
  count: { type: Number, default: 0 },
}, { _id: false });

const dsaStreakSchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  currentStreak:  { type: Number, default: 0 },
  longestStreak:  { type: Number, default: 0 },
  lastActiveDate: { type: String, default: null }, // 'YYYY-MM-DD'
  totalActiveDays:{ type: Number, default: 0 },
  activityLog:    [activityEntrySchema],           // heatmap data — one entry per active day
}, { timestamps: true });

module.exports = mongoose.model('DSAStreak', dsaStreakSchema);
