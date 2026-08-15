const Student = require('../models/Student');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const Todo = require('../models/Todo');
const Submission = require('../models/Submission');

// Helper to calculate profile completion
const calculateProfileCompletion = (student, user) => {
  let score = 0;
  let total = 100;
  
  if (user?.avatar) score += 10;
  if (student?.phone) score += 10;
  if (student?.college) score += 10;
  if (student?.branch) score += 10;
  if (student?.year) score += 10;
  if (student?.cgpa > 0) score += 10;
  if (student?.skills && student.skills.length > 0) score += 10;
  if (student?.linkedIn) score += 10;
  if (student?.github) score += 10;
  if (student?.targetCompanies && student.targetCompanies.length > 0) score += 10;

  return score;
};

// @route GET /api/student/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id })
      .populate('userId', 'name email avatar');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    // Update profile completion %
    const completion = calculateProfileCompletion(student, student.userId);
    if (student.profileCompletion !== completion) {
      student.profileCompletion = completion;
      await student.save();
    }

    const applications = await Application.find({ studentId: student._id })
      .populate('companyId', 'name logo').sort({ createdAt: -1 }).limit(5);

    const notifications = await Notification.find({ userId: req.user._id, isRead: false })
      .sort({ createdAt: -1 }).limit(10);

    // Fetch today's todos
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayTodos = await Todo.find({
      userId: req.user._id,
      $or: [
        { completed: false },
        { completedAt: { $gte: today, $lt: tomorrow } }
      ]
    }).sort({ order: 1, createdAt: -1 });

    // Fetch heatmap data (last 365 days)
    const oneYearAgo = new Date();
    oneYearAgo.setDate(oneYearAgo.getDate() - 365);
    const heatmapLogs = await ActivityLog.find({
      userId: req.user._id,
      date: { $gte: oneYearAgo }
    }).sort({ date: 1 });

    // Group heatmap logs by date string (YYYY-MM-DD)
    const heatmapData = {};
    heatmapLogs.forEach(log => {
      const dateStr = log.date.toISOString().split('T')[0];
      heatmapData[dateStr] = (heatmapData[dateStr] || 0) + log.count;
    });

    // Fetch weekly progress (last 7 days)
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 6); // Last 7 days including today
    startOfWeek.setHours(0, 0, 0, 0);

    const weeklyLogs = await ActivityLog.find({
      userId: req.user._id,
      date: { $gte: startOfWeek }
    });

    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyDataMap = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);
      const dayName = daysOfWeek[d.getDay()];
      weeklyDataMap[dayName] = { day: dayName, problems: 0, hours: 0 };
    }

    weeklyLogs.forEach(log => {
      const dayName = daysOfWeek[log.date.getDay()];
      if (weeklyDataMap[dayName]) {
        if (log.activityType === 'problem_solved') {
          weeklyDataMap[dayName].problems += log.count;
        } else if (log.activityType === 'study_session') {
          weeklyDataMap[dayName].hours += log.count; // log.count holds study hours
        }
      }
    });

    const weeklyProgress = Object.values(weeklyDataMap);

    // Fetch real DSA Topic Stats populated from Submissions
    const submissions = await Submission.find({
      studentId: student._id,
      status: 'Accepted'
    }).populate('problemId');

    const topicStats = {};
    submissions.forEach(sub => {
      if (sub.problemId && sub.problemId.topics) {
        sub.problemId.topics.forEach(t => {
          topicStats[t] = (topicStats[t] || 0) + 1;
        });
      }
    });

    const dsaTopics = Object.keys(topicStats).map(topic => ({
      topic,
      solved: topicStats[topic]
    })).sort((a, b) => b.solved - a.solved).slice(0, 6);

    const stats = {
      placementReadiness: student.placementReadiness || 0,
      resumeScore: student.resumeScore || 0,
      streak: student.streak || 0,
      companiesApplied: await Application.countDocuments({ studentId: student._id }),
      mockInterviewsDone: student.mockInterviewsDone || 0,
      codingSolved: student.codingStats?.solved || 0,
      cgpa: student.cgpa || 0,
      xp: student.xp || 0,
      level: student.level || 1,
      profileCompletion: completion,
      targetCompany: student.targetCompanies?.[0] || 'Not Set',
      targetRole: student.targetRoles?.[0] || 'Not Set'
    };

    // Calculate upcoming deadlines (e.g. applications deadline, mock interviews)
    const upcomingEvents = [];
    const pendingApps = await Application.find({
      studentId: student._id,
      deadline: { $gte: new Date() }
    }).populate('companyId').sort({ deadline: 1 }).limit(3);

    pendingApps.forEach(app => {
      upcomingEvents.push({
        title: `${app.companyId?.name || 'Company'} Deadline`,
        date: app.deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        type: 'deadline'
      });
    });

    res.json({
      success: true,
      student,
      stats,
      applications,
      notifications,
      heatmapData,
      weeklyProgress,
      dsaTopics,
      todayTodos,
      upcomingEvents
    });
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
    const allowed = [
      'branch','year','section','cgpa','backlogs','phone','city','state','bio',
      'linkedIn','github','portfolio','skills','targetRoles','targetCompanies','activeRoadmap',
      // Missing fields now included:
      'college','gender','dateOfBirth','graduationYear','codeforces','hackerrank',
      'geeksforgeeks','leetcode','preferredLocation','careerGoal','interests'
    ];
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

// @route DELETE /api/student/applications/:id
exports.deleteApplication = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    const app = await Application.findOneAndDelete({ _id: req.params.id, studentId: student._id });
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, message: 'Application deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/student/activity
exports.addActivity = async (req, res) => {
  try {
    const { activityType, count, details } = req.body;
    if (!activityType) return res.status(400).json({ success: false, message: 'Activity type is required' });
    
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const log = await ActivityLog.create({
      userId: req.user._id,
      activityType,
      count: count || 1,
      details,
      date: new Date()
    });

    // Award XP based on activity type
    let xpGained = 0;
    if (activityType === 'problem_solved') {
      xpGained = 50 * (count || 1);
      student.codingStats.solved += (count || 1);
    } else if (activityType === 'quiz_completed') {
      xpGained = 30;
    } else if (activityType === 'mock_interview') {
      xpGained = 150;
      student.mockInterviewsDone += 1;
    } else if (activityType === 'study_session') {
      xpGained = 20 * (count || 1); // 20 XP per hour
    } else if (activityType === 'resume_update') {
      xpGained = 40;
    }

    student.xp += xpGained;
    // Simple level up formula: Level = Math.floor(sqrt(XP/100)) + 1
    const newLevel = Math.floor(Math.sqrt(student.xp / 100)) + 1;
    if (newLevel > student.level) {
      student.level = newLevel;
    }

    await student.save();

    res.status(201).json({ success: true, log, xpGained, currentXp: student.xp, currentLevel: student.level });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/student/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const { college, branch, year, limit = 20 } = req.query;

    // Find current student for rank context
    const currentStudent = await Student.findOne({ userId: req.user._id }).populate('userId', 'name avatar');

    // Build filter
    const filter = {};
    if (college) filter.college = new RegExp(college, 'i');
    if (branch) filter.branch = branch;
    if (year) filter.year = parseInt(year);

    const students = await Student.find(filter)
      .populate('userId', 'name avatar')
      .sort({ xp: -1 })
      .limit(parseInt(limit))
      .lean();

    const leaderboard = students.map((s, index) => ({
      rank: index + 1,
      name: s.userId?.name || 'Student',
      avatar: s.userId?.avatar || null,
      college: s.college || 'N/A',
      branch: s.branch || 'N/A',
      year: s.year || 'N/A',
      xp: s.xp || 0,
      level: s.level || 1,
      codingSolved: s.codingStats?.solved || 0,
      streak: s.streak || 0,
      isCurrentUser: s.userId?._id?.toString() === req.user._id.toString()
    }));

    // Find current user rank even if not in top N
    const myRank = await Student.countDocuments({ xp: { $gt: currentStudent?.xp || 0 }, ...filter }) + 1;

    res.json({ success: true, leaderboard, myRank, myXP: currentStudent?.xp || 0 });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/student/notifications
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 }).limit(20);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/student/notifications/:id/read
exports.markNotificationRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { isRead: true } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/student/notifications/read-all
exports.markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
