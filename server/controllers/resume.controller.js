const Resume = require('../models/Resume');
const Student = require('../models/Student');

exports.getResumes = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    const resumes = await Resume.find({ studentId: student._id }).sort({ updatedAt: -1 });
    res.json({ success: true, resumes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createResume = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    const count = await Resume.countDocuments({ studentId: student._id });
    const resume = await Resume.create({ studentId: student._id, version: count + 1, ...req.body });
    res.status(201).json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateResume = async (req, res) => {
  try {
    const resume = await Resume.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.analyzeResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    // Simplified scoring — integrate OpenAI for full AI analysis
    const hasAllSections = ['education','experience','projects','skills','certifications']
      .filter(s => resume[s]?.length > 0).length;
    const atsScore = Math.min(100, hasAllSections * 18 + 10);
    const suggestions = [];
    if (!resume.personalInfo?.summary) suggestions.push('Add a professional summary');
    if (!resume.experience?.length) suggestions.push('Add work experience or internships');
    if (resume.skills?.technical?.length < 5) suggestions.push('Add more technical skills');
    if (!resume.projects?.length) suggestions.push('Add at least 2 projects');

    resume.atsScore = atsScore;
    resume.overallScore = atsScore;
    resume.aiSuggestions = suggestions;
    await resume.save();

    res.json({ success: true, atsScore, overallScore: atsScore, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteResume = async (req, res) => {
  try {
    await Resume.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resume deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
