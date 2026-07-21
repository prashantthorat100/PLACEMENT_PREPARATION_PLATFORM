const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingProblem', required: true },
  language: { type: String, required: true },
  code: { type: String, required: true },
  status: { type: String, enum: ['Accepted','Wrong Answer','TLE','MLE','Runtime Error','Compilation Error','Pending'], default: 'Pending' },
  runtime: Number,
  memory: Number,
  testCasesPassed: { type: Number, default: 0 },
  totalTestCases: { type: Number, default: 0 },
  aiReview: String,
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
