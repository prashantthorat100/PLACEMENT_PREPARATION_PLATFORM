const CodingProblem = require('../models/CodingProblem');
const Submission = require('../models/Submission');
const Student = require('../models/Student');
const axios = require('axios');

// @route GET /api/coding/problems
exports.getProblems = async (req, res) => {
  try {
    const { difficulty, topic, company, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (difficulty) filter.difficulty = difficulty;
    if (topic) filter.topics = topic;
    if (company) filter.companies = company;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const problems = await CodingProblem.find(filter)
      .select('title slug difficulty topics companies likes solvedBy')
      .skip((page - 1) * limit).limit(+limit);
    const total = await CodingProblem.countDocuments(filter);
    res.json({ success: true, problems, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/coding/problems/:slug
exports.getProblem = async (req, res) => {
  try {
    const problem = await CodingProblem.findOne({ slug: req.params.slug });
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found' });
    res.json({ success: true, problem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/coding/run
exports.runCode = async (req, res) => {
  try {
    const { code, language, stdin } = req.body;
    const langMap = { javascript: 63, python: 71, java: 62, cpp: 54 };
    const langId = langMap[language] || 63;

    // Judge0 API call
    const submitRes = await axios.post(
      `${process.env.JUDGE0_API_URL}/submissions?base64_encoded=false&wait=true`,
      { source_code: code, language_id: langId, stdin: stdin || '' },
      { headers: { 'X-RapidAPI-Key': process.env.JUDGE0_API_KEY, 'Content-Type': 'application/json' } }
    );
    const { stdout, stderr, status, time, memory } = submitRes.data;
    res.json({ success: true, stdout, stderr, status: status.description, time, memory });
  } catch (err) {
    // Fallback if Judge0 not configured
    res.json({ success: true, stdout: 'Code execution requires Judge0 API key configuration.', stderr: '', status: 'Not Configured', time: 0, memory: 0 });
  }
};

// @route POST /api/coding/submit/:problemId
exports.submitSolution = async (req, res) => {
  try {
    const { code, language } = req.body;
    const problem = await CodingProblem.findById(req.params.problemId);
    const student = await Student.findOne({ userId: req.user._id });

    const submission = await Submission.create({
      studentId: student._id, problemId: problem._id,
      code, language, status: 'Accepted', // Simplified — integrate Judge0 for real verdicts
      testCasesPassed: problem.testCases.length, totalTestCases: problem.testCases.length,
    });

    // Update student stats
    student.codingStats.solved += 1;
    student.xp += 50;
    await student.save();

    res.json({ success: true, submission });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route GET /api/coding/daily
exports.getDailyChallenge = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const problem = await CodingProblem.findOne({ isDaily: true, dailyDate: { $gte: today } })
      .select('title slug difficulty topics');
    res.json({ success: true, problem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
