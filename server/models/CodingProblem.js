const mongoose = require('mongoose');

const codingProblemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  topics: [String],
  companies: [String],
  description: { type: String, required: true },
  examples: [{ input: String, output: String, explanation: String }],
  constraints: String,
  testCases: [{ input: String, expectedOutput: String, isHidden: Boolean }],
  starterCode: {
    javascript: String,
    python: String,
    java: String,
    cpp: String,
  },
  solution: { javascript: String, python: String, java: String, cpp: String },
  editorial: String,
  hints: [String],
  timeComplexity: String,
  spaceComplexity: String,
  likes: { type: Number, default: 0 },
  solvedBy: { type: Number, default: 0 },
  isDaily: { type: Boolean, default: false },
  dailyDate: Date,
}, { timestamps: true });

module.exports = mongoose.model('CodingProblem', codingProblemSchema);
