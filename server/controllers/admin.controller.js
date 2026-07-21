const User = require('../models/User');
const Student = require('../models/Student');
const Application = require('../models/Application');
const Company = require('../models/Company');

// @route GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalStudents, totalCompanies, totalApplications, placedStudents] = await Promise.all([
      Student.countDocuments(),
      Company.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: 'Accepted' }),
    ]);
    res.json({ success: true, stats: { totalStudents, totalCompanies, totalApplications, placedStudents, placementRate: totalStudents ? Math.round((placedStudents / totalStudents) * 100) : 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/admin/students
exports.getStudents = async (req, res) => {
  try {
    const { branch, year, page = 1, limit = 20, search } = req.query;
    const userFilter = {};
    if (search) userFilter.name = { $regex: search, $options: 'i' };
    const users = await User.find({ role: 'student', ...userFilter }).select('_id name email avatar').lean();
    const userIds = users.map(u => u._id);
    const studentFilter = { userId: { $in: userIds } };
    if (branch) studentFilter.branch = branch;
    if (year) studentFilter.year = +year;

    const students = await Student.find(studentFilter)
      .populate('userId', 'name email avatar isVerified lastLogin')
      .skip((page - 1) * limit).limit(+limit).sort({ createdAt: -1 });
    const total = await Student.countDocuments(studentFilter);
    res.json({ success: true, students, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/admin/students/:id/activate
exports.toggleStudentStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
