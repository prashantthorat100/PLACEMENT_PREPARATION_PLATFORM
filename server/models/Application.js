const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  jobTitle: String,
  status: {
    type: String,
    enum: ['Interested','Applied','OA Scheduled','OA Cleared','Interview 1','Interview 2','HR Round','Offer Received','Rejected','Accepted'],
    default: 'Interested'
  },
  statusTimeline: [{
    status: String,
    date: { type: Date, default: Date.now },
    note: String,
  }],
  appliedDate: Date,
  deadline: Date,
  interviewDates: [Date],
  notes: String,
  documents: [{ name: String, url: String }],
  ctcOffered: String,
  offerLetterUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
