const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: String,
  website: String,
  description: String,
  type: { type: String, enum: ['Product','Service','Startup','MNC','PSU'], default: 'Product' },
  eligibility: {
    cgpa: { type: Number, default: 6.5 },
    backlogs: { type: Number, default: 0 },
    branches: [String],
    years: [Number],
  },
  ctc: String,
  roles: [String],
  hiringProcess: [{ step: Number, title: String, description: String }],
  locations: [String],
  deadline: Date,
  isActive: { type: Boolean, default: true },

  // Preparation content
  interviewQuestions: [{ question: String, type: String, answer: String }],
  codingQuestions: [{ title: String, difficulty: String, link: String }],
  aptitudePattern: String,
  hrQuestions: [String],
  pastExperiences: [{ author: String, year: Number, content: String, verdict: String }],
  resources: [{ title: String, url: String, type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
