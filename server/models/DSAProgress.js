const mongoose = require('mongoose');

const dsaProgressSchema = new mongoose.Schema({
  userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problemId:       { type: mongoose.Schema.Types.ObjectId, ref: 'DSAProblem', required: true },

  // Solve status
  isSolved:        { type: Boolean, default: false },
  solvedAt:        { type: Date },

  // Bookmarks & revision
  isBookmarked:    { type: Boolean, default: false },
  isRevision:      { type: Boolean, default: false },
  revisionDueDate: { type: Date },
  lastRevised:     { type: Date },
  revisionCount:   { type: Number, default: 0 },

  // Tracking
  timeSpent:       { type: Number, default: 0 }, // minutes
  attempts:        { type: Number, default: 0 },
  lastViewed:      { type: Date },

  // Notes
  notes:           { type: String, default: '' },
}, { timestamps: true });

// Composite unique index so one user has one progress record per problem
dsaProgressSchema.index({ userId: 1, problemId: 1 }, { unique: true });
dsaProgressSchema.index({ userId: 1, isSolved: 1 });
dsaProgressSchema.index({ userId: 1, isBookmarked: 1 });
dsaProgressSchema.index({ userId: 1, isRevision: 1 });

module.exports = mongoose.model('DSAProgress', dsaProgressSchema);
