const mongoose = require('mongoose');

const dsaProblemSchema = new mongoose.Schema({
  number:            { type: Number, required: true, unique: true },
  title:             { type: String, required: true },
  slug:              { type: String, required: true, unique: true },
  difficulty:        { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  topic:             { type: String, required: true },
  subtopic:          { type: String, default: '' },

  // Links
  leetcodeUrl:       { type: String, default: '' },
  articleUrl:        { type: String, default: '' },
  youtubeUrl:        { type: String, default: '' },

  // Metadata
  companies:         [{ type: String }],
  sheetSources:      [{ type: String }],   // e.g. 'Striver A2Z', 'Apna College'
  hints:             [{ type: String }],
  editorial:         { type: String, default: '' },

  // Metrics
  importanceRating:  { type: Number, min: 1, max: 5, default: 3 },
  interviewFrequency:{ type: Number, min: 1, max: 10, default: 5 },
  acceptanceRate:    { type: Number, default: 0 },  // percentage
  estimatedTime:     { type: Number, default: 30 }, // minutes

  // Daily
  isDaily:           { type: Boolean, default: false },
  dailyDate:         { type: Date },
}, { timestamps: true });

dsaProblemSchema.index({ topic: 1 });
dsaProblemSchema.index({ difficulty: 1 });
dsaProblemSchema.index({ companies: 1 });
dsaProblemSchema.index({ number: 1 });
dsaProblemSchema.index({ title: 'text' });

module.exports = mongoose.model('DSAProblem', dsaProblemSchema);
