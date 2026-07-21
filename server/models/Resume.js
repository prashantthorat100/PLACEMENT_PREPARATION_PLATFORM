const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  title: { type: String, default: 'My Resume' },
  templateId: { type: String, default: 'modern' },
  isDefault: { type: Boolean, default: false },
  version: { type: Number, default: 1 },

  personalInfo: {
    name: String, email: String, phone: String, city: String,
    linkedIn: String, github: String, portfolio: String, summary: String,
  },
  education: [{
    institution: String, degree: String, field: String,
    cgpa: String, startYear: String, endYear: String,
  }],
  experience: [{
    company: String, role: String, location: String,
    startDate: String, endDate: String, isCurrent: Boolean,
    description: [String],
  }],
  projects: [{
    name: String, description: String, techStack: [String],
    githubUrl: String, liveUrl: String,
  }],
  skills: { technical: [String], soft: [String], tools: [String], languages: [String] },
  certifications: [{ name: String, issuer: String, date: String, url: String }],
  achievements: [String],
  interests: [String],

  // AI Analysis
  atsScore: { type: Number, default: 0 },
  grammarScore: { type: Number, default: 0 },
  keywordScore: { type: Number, default: 0 },
  overallScore: { type: Number, default: 0 },
  aiSuggestions: [String],
  missingKeywords: [String],
  pdfUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
