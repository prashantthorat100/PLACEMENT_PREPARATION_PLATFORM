const Student = require('../models/Student');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

// @route GET /api/student/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'name email avatar');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const applications = await Application.find({ studentId: student._id })
      .populate('companyId', 'name logo').sort({ createdAt: -1 }).limit(5);

    const notifications = await Notification.find({ userId: req.user._id, isRead: false })
      .sort({ createdAt: -1 }).limit(10);

    const stats = {
      placementReadiness: student.placementReadiness,
      resumeScore: student.resumeScore || 0,
      streak: student.streak,
      companiesApplied: await Application.countDocuments({ studentId: student._id }),
      mockInterviewsDone: student.mockInterviewsDone,
      codingSolved: student.codingStats.solved,
      cgpa: student.cgpa,
      xp: student.xp,
      level: student.level,
    };

    res.json({ success: true, student, stats, applications, notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/student/profile
exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id }).populate('userId', '-password');
    if (!student) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/student/profile
exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['branch','year','section','cgpa','backlogs','phone','city','state','bio','linkedIn','github','portfolio','skills','targetRoles','targetCompanies','activeRoadmap'];
    const updates = {};
    allowed.forEach(key => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });

    const student = await Student.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/student/applications
exports.getApplications = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    const apps = await Application.find({ studentId: student._id })
      .populate('companyId', 'name logo type ctc').sort({ updatedAt: -1 });
    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/student/applications
exports.createApplication = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    const app = await Application.create({ studentId: student._id, ...req.body,
      statusTimeline: [{ status: req.body.status || 'Interested', note: 'Added to tracker' }]
    });
    res.status(201).json({ success: true, application: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/student/applications/:id
exports.updateApplication = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    if (req.body.status && req.body.status !== app.status) {
      app.statusTimeline.push({ status: req.body.status, note: req.body.note || '' });
    }
    Object.assign(app, req.body);
    await app.save();
    res.json({ success: true, application: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
