const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  // companyId is optional — students can track applications to any company (not just DB companies)
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  // companyName is for manually-tracked companies not in DB
  companyName: String,
  jobTitle: String,
  jobLink: String,
  salary: String,
  location: String,
  status: {
    type: String,
    enum: ['Interested','Applied','OA','Interview','Offer','Rejected'],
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
