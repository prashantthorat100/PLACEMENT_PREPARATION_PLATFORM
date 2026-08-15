const DSAProblem  = require('../models/DSAProblem');
const DSAProgress = require('../models/DSAProgress');
const DSAStreak   = require('../models/DSAStreak');

const TOPIC_ORDER = [
  'Arrays',
  'Sorting',
  '2D Arrays',
  'Strings',
  'Two Pointer',
  'Sliding Window',
  'Binary Search',
  'Linked List',
  'Stack',
  'Queue & Deque',
  'Recursion',
  'Backtracking',
  'Binary Tree',
  'BST',
  'Heap',
  'HashMap',
  'Graph',
  'Greedy',
  'Dynamic Programming',
  'Trie',
  'Bit Manipulation',
  'Segment Tree',
  'Disjoint Set Union',
  'Advanced Graphs',
];

const getTopicOrder = (topic) => {
  const idx = TOPIC_ORDER.indexOf(topic);
  return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
};

const displayTopicExpr = {
  $cond: [
    { $and: [{ $eq: ['$topic', 'Arrays'] }, { $eq: ['$subtopic', 'Matrix'] }] },
    '2D Arrays',
    '$topic',
  ],
};

const getDisplayTopic = (problem) => {
  if (problem?.topic === 'Arrays' && problem?.subtopic === 'Matrix') return '2D Arrays';
  return problem?.topic;
};

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const toDateStr = (d = new Date()) => d.toISOString().slice(0, 10); // 'YYYY-MM-DD'

/**
 * Update streak document after a problem is solved today.
 */
async function recordActivity(userId) {
  const today = toDateStr();
  let streak = await DSAStreak.findOne({ userId });

  if (!streak) {
    streak = new DSAStreak({ userId });
  }

  const yesterday = toDateStr(new Date(Date.now() - 86400000));

  // Update activity log — upsert today's entry
  const idx = streak.activityLog.findIndex(e => e.date === today);
  if (idx >= 0) {
    streak.activityLog[idx].count += 1;
  } else {
    streak.activityLog.push({ date: today, count: 1 });
    streak.totalActiveDays += 1;

    // Recalculate current streak
    if (streak.lastActiveDate === yesterday) {
      streak.currentStreak += 1;
    } else if (streak.lastActiveDate !== today) {
      streak.currentStreak = 1;
    }

    if (streak.currentStreak > streak.longestStreak) {
      streak.longestStreak = streak.currentStreak;
    }
    streak.lastActiveDate = today;
  }

  await streak.save();
}

/**
 * Recalculate streak when a problem is un-solved.
 * Simply decrements today's count; does not change the streak day calculation.
 */
async function decrementActivity(userId) {
  const today = toDateStr();
  const streak = await DSAStreak.findOne({ userId });
  if (!streak) return;
  const idx = streak.activityLog.findIndex(e => e.date === today);
  if (idx >= 0 && streak.activityLog[idx].count > 0) {
    streak.activityLog[idx].count -= 1;
  }
  await streak.save();
}

/* ─────────────────────────────────────────────
   GET /api/dsa/problems
   Query: topic, difficulty, company, status (solved|unsolved|bookmarked|revision), search, page, limit, sort
───────────────────────────────────────────── */
exports.getProblems = async (req, res) => {
  try {
    const {
      topic, difficulty, company, status, search,
      page = 1, limit = 50, sort = 'number',
    } = req.query;

    const filter = {};
    if (topic)      filter.topic = topic;
    if (difficulty) filter.difficulty = difficulty;
    if (company)    filter.companies = company;
    if (search)     filter.$text = { $search: search };

    const sortMap = {
      number: { number: 1 },
      difficulty: { difficulty: 1, number: 1 },
      alphabetical: { title: 1 },
      frequency: { interviewFrequency: -1 },
      acceptance: { acceptanceRate: -1 },
      time: { estimatedTime: 1 },
    };
    const sortObj = sortMap[sort] || { number: 1 };

    let problems = await DSAProblem.find(filter)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(+limit)
      .lean();

    const total = await DSAProblem.countDocuments(filter);

    // Merge user progress
    const problemIds = problems.map(p => p._id);
    const progList = await DSAProgress.find({
      userId: req.user._id,
      problemId: { $in: problemIds },
    }).lean();
    const progMap = {};
    progList.forEach(pr => { progMap[pr.problemId.toString()] = pr; });

    problems = problems.map(p => ({
      ...p,
      progress: progMap[p._id.toString()] || null,
    }));

    // Filter by status (post-merge since status is user-specific)
    if (status === 'solved')     problems = problems.filter(p => p.progress?.isSolved);
    if (status === 'unsolved')   problems = problems.filter(p => !p.progress?.isSolved);
    if (status === 'bookmarked') problems = problems.filter(p => p.progress?.isBookmarked);
    if (status === 'revision')   problems = problems.filter(p => p.progress?.isRevision);

    res.json({ success: true, problems, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/topics
   Returns all distinct topics with per-user stats
───────────────────────────────────────────── */
exports.getTopics = async (req, res) => {
  try {
    // Aggregate problems grouped by topic
    const topicAgg = await DSAProblem.aggregate([
      {
        $group: {
          _id: '$topic',
          total: { $sum: 1 },
          easy:  { $sum: { $cond: [{ $eq: ['$difficulty', 'Easy'] }, 1, 0] } },
          medium:{ $sum: { $cond: [{ $eq: ['$difficulty', 'Medium'] }, 1, 0] } },
          hard:  { $sum: { $cond: [{ $eq: ['$difficulty', 'Hard'] }, 1, 0] } },
          problemIds: { $push: '$_id' },
        },
      },
    ]);

    // Get user's solved counts per topic
    const solvedProgress = await DSAProgress.find({
      userId: req.user._id,
      isSolved: true,
    }).populate('problemId', 'topic difficulty').lean();

    const solvedByTopic = {};
    solvedProgress.forEach(pr => {
      if (!pr.problemId) return;
      const t = pr.problemId.topic;
      if (!solvedByTopic[t]) solvedByTopic[t] = { total: 0, easy: 0, medium: 0, hard: 0 };
      solvedByTopic[t].total += 1;
      const d = pr.problemId.difficulty;
      if (d === 'Easy')   solvedByTopic[t].easy += 1;
      if (d === 'Medium') solvedByTopic[t].medium += 1;
      if (d === 'Hard')   solvedByTopic[t].hard += 1;
    });

    const topics = topicAgg.map(t => ({
      name: t._id,
      total: t.total,
      easy: t.easy,
      medium: t.medium,
      hard: t.hard,
      solved: solvedByTopic[t._id]?.total || 0,
      solvedEasy: solvedByTopic[t._id]?.easy || 0,
      solvedMedium: solvedByTopic[t._id]?.medium || 0,
      solvedHard: solvedByTopic[t._id]?.hard || 0,
      completionPct: t.total > 0 ? Math.round(((solvedByTopic[t._id]?.total || 0) / t.total) * 100) : 0,
    })).sort((a, b) => getTopicOrder(a.name) - getTopicOrder(b.name) || a.name.localeCompare(b.name));

    res.json({ success: true, topics });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/dashboard
   Returns user stats, streak, heatmap, topic summary
───────────────────────────────────────────── */
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalProblems, streakDoc, allProgress] = await Promise.all([
      DSAProblem.countDocuments(),
      DSAStreak.findOne({ userId }).lean(),
      DSAProgress.find({ userId }).populate('problemId', 'topic difficulty').lean(),
    ]);

    const solved    = allProgress.filter(p => p.isSolved);
    const solvedEasy   = solved.filter(p => p.problemId?.difficulty === 'Easy').length;
    const solvedMedium = solved.filter(p => p.problemId?.difficulty === 'Medium').length;
    const solvedHard   = solved.filter(p => p.problemId?.difficulty === 'Hard').length;

    const today = toDateStr();
    const weekAgo  = new Date(Date.now() - 7  * 86400000);
    const monthAgo = new Date(Date.now() - 30 * 86400000);

    const thisWeek  = solved.filter(p => p.solvedAt && new Date(p.solvedAt) >= weekAgo).length;
    const thisMonth = solved.filter(p => p.solvedAt && new Date(p.solvedAt) >= monthAgo).length;

    // Heatmap — last 365 days
    const heatmap = {};
    (streakDoc?.activityLog || []).forEach(e => { heatmap[e.date] = e.count; });

    // Topic completion summary
    const topicMap = {};
    allProgress.forEach(p => {
      if (!p.problemId) return;
      const t = p.problemId.topic;
      if (!topicMap[t]) topicMap[t] = { solved: 0 };
      if (p.isSolved) topicMap[t].solved += 1;
    });

    // Company progress
    const companyProblems = await DSAProblem.aggregate([
      { $unwind: '$companies' },
      { $group: { _id: '$companies', total: { $sum: 1 }, problemIds: { $push: '$_id' } } },
      { $sort: { total: -1 } },
      { $limit: 16 },
    ]);

    const solvedIds = new Set(solved.map(p => p.problemId?._id?.toString()));
    const companyStats = companyProblems.map(c => ({
      name: c._id,
      total: c.total,
      solved: c.problemIds.filter(id => solvedIds.has(id.toString())).length,
    }));

    res.json({
      success: true,
      stats: {
        totalProblems,
        totalSolved: solved.length,
        remaining: totalProblems - solved.length,
        solvedEasy, solvedMedium, solvedHard,
        completionPct: totalProblems > 0 ? Math.round((solved.length / totalProblems) * 100) : 0,
        thisWeek, thisMonth,
        bookmarks: allProgress.filter(p => p.isBookmarked).length,
        revisions: allProgress.filter(p => p.isRevision).length,
      },
      streak: {
        current:        streakDoc?.currentStreak || 0,
        longest:        streakDoc?.longestStreak || 0,
        totalActiveDays:streakDoc?.totalActiveDays || 0,
        lastActive:     streakDoc?.lastActiveDate || null,
        solvedToday:    heatmap[today] || 0,
      },
      heatmap,
      topicMap,
      companyStats,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/daily
   Returns 3–5 daily challenge problems
───────────────────────────────────────────── */
exports.getDaily = async (req, res) => {
  try {
    const userId = req.user._id;

    const progress = await DSAProgress.find({ userId, isSolved: true })
      .populate('problemId', 'topic difficulty').lean();

    const solvedIds = new Set(progress.map(p => p.problemId?._id?.toString()));

    const daily = await DSAProblem.aggregate([
      { $match: { _id: { $nin: [...solvedIds].map(id => { try { return new (require('mongoose').Types.ObjectId)(id); } catch(e){ return null; } }).filter(Boolean) } } },
      { $sort: { interviewFrequency: -1, importanceRating: -1 } },
      { $limit: 30 },
      { $sample: { size: 5 } },
    ]);

    const ids = daily.map(p => p._id);
    const progList = await DSAProgress.find({ userId, problemId: { $in: ids } }).lean();
    const progMap = {};
    progList.forEach(pr => { progMap[pr.problemId.toString()] = pr; });

    const result = daily.map(p => ({
      ...p,
      progress: progMap[p._id.toString()] || null,
    }));

    res.json({ success: true, daily: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/companies
───────────────────────────────────────────── */
exports.getCompanies = async (req, res) => {
  try {
    const userId = req.user._id;

    const companies = await DSAProblem.aggregate([
      { $unwind: '$companies' },
      {
        $group: {
          _id: '$companies',
          total: { $sum: 1 },
          easy:   { $sum: { $cond: [{ $eq: ['$difficulty', 'Easy']   }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$difficulty', 'Medium'] }, 1, 0] } },
          hard:   { $sum: { $cond: [{ $eq: ['$difficulty', 'Hard']   }, 1, 0] } },
          problemIds: { $push: '$_id' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const solved = await DSAProgress.find({ userId, isSolved: true })
      .select('problemId').lean();
    const solvedSet = new Set(solved.map(s => s.problemId.toString()));

    const result = companies.map(c => ({
      name: c._id,
      total: c.total,
      easy: c.easy,
      medium: c.medium,
      hard: c.hard,
      solved: c.problemIds.filter(id => solvedSet.has(id.toString())).length,
    }));

    res.json({ success: true, companies: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/company/:name
   Problems for a specific company
───────────────────────────────────────────── */
exports.getCompanyProblems = async (req, res) => {
  try {
    const { name } = req.params;
    const problems = await DSAProblem.find({ companies: name })
      .sort({ interviewFrequency: -1, number: 1 })
      .lean();

    const ids = problems.map(p => p._id);
    const prog = await DSAProgress.find({ userId: req.user._id, problemId: { $in: ids } }).lean();
    const progMap = {};
    prog.forEach(p => { progMap[p.problemId.toString()] = p; });

    const result = problems.map(p => ({ ...p, progress: progMap[p._id.toString()] || null }));
    res.json({ success: true, problems: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   POST /api/dsa/progress/:problemId
   Toggle solved / unsolved
───────────────────────────────────────────── */
exports.toggleProgress = async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.user._id;

    let progress = await DSAProgress.findOne({ userId, problemId });
    if (!progress) {
      progress = new DSAProgress({ userId, problemId });
    }

    const wasUnsolved = !progress.isSolved;
    progress.isSolved = wasUnsolved;
    if (wasUnsolved) {
      progress.solvedAt = new Date();
      progress.attempts = (progress.attempts || 0) + 1;
      await recordActivity(userId);
    } else {
      progress.solvedAt = null;
      await decrementActivity(userId);
    }

    await progress.save();

    // Update student codingStats
    const Student = require('../models/Student');
    const problem = await DSAProblem.findById(problemId);
    const student = await Student.findOne({ userId });
    if (student && problem) {
      const diff = problem.difficulty.toLowerCase();
      const delta = wasUnsolved ? 1 : -1;
      student.codingStats.solved = Math.max(0, (student.codingStats.solved || 0) + delta);
      if (diff === 'easy')   student.codingStats.easy   = Math.max(0, (student.codingStats.easy   || 0) + delta);
      if (diff === 'medium') student.codingStats.medium = Math.max(0, (student.codingStats.medium || 0) + delta);
      if (diff === 'hard')   student.codingStats.hard   = Math.max(0, (student.codingStats.hard   || 0) + delta);
      if (wasUnsolved) student.xp = (student.xp || 0) + (diff === 'easy' ? 10 : diff === 'medium' ? 25 : 50);
      await student.save({ validateBeforeSave: false });
    }

    res.json({ success: true, problemId, progress });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   POST /api/dsa/bookmark/:problemId
───────────────────────────────────────────── */
exports.toggleBookmark = async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.user._id;

    let progress = await DSAProgress.findOne({ userId, problemId });
    if (!progress) progress = new DSAProgress({ userId, problemId });

    progress.isBookmarked = !progress.isBookmarked;
    await progress.save();

    res.json({ success: true, problemId, isBookmarked: progress.isBookmarked });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   POST /api/dsa/revision/:problemId
───────────────────────────────────────────── */
exports.toggleRevision = async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.user._id;

    let progress = await DSAProgress.findOne({ userId, problemId });
    if (!progress) progress = new DSAProgress({ userId, problemId });

    progress.isRevision = !progress.isRevision;
    if (progress.isRevision) {
      // Set revision due in 3 days
      progress.revisionDueDate = new Date(Date.now() + 3 * 86400000);
    } else {
      progress.revisionDueDate = null;
    }
    await progress.save();

    res.json({ success: true, problemId, isRevision: progress.isRevision, revisionDueDate: progress.revisionDueDate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   POST /api/dsa/note/:problemId
───────────────────────────────────────────── */
exports.saveNote = async (req, res) => {
  try {
    const { problemId } = req.params;
    const { notes } = req.body;
    const userId = req.user._id;

    let progress = await DSAProgress.findOne({ userId, problemId });
    if (!progress) progress = new DSAProgress({ userId, problemId });

    progress.notes = notes || '';
    await progress.save();

    res.json({ success: true, notes: progress.notes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/bookmarks
───────────────────────────────────────────── */
exports.getBookmarks = async (req, res) => {
  try {
    const progs = await DSAProgress.find({ userId: req.user._id, isBookmarked: true })
      .populate('problemId').lean();
    const problems = progs.map(p => ({ ...p.problemId, progress: p }));
    res.json({ success: true, problems });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/revision
───────────────────────────────────────────── */
exports.getRevisions = async (req, res) => {
  try {
    const progs = await DSAProgress.find({ userId: req.user._id, isRevision: true })
      .populate('problemId').lean();
    const problems = progs.map(p => ({ ...p.problemId, progress: p }));
    res.json({ success: true, problems });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* ─────────────────────────────────────────────
   GET /api/dsa/stats  (detailed statistics)
───────────────────────────────────────────── */
exports.getStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [allProgress, streakDoc] = await Promise.all([
      DSAProgress.find({ userId }).populate('problemId', 'topic difficulty acceptanceRate estimatedTime').lean(),
      DSAStreak.findOne({ userId }).lean(),
    ]);

    const solved = allProgress.filter(p => p.isSolved && p.problemId);

    // Topic breakdown
    const topicBreakdown = {};
    solved.forEach(p => {
      const t = p.problemId.topic;
      if (!topicBreakdown[t]) topicBreakdown[t] = 0;
      topicBreakdown[t] += 1;
    });

    const entries = Object.entries(topicBreakdown).sort((a, b) => b[1] - a[1]);
    const strongestTopic = entries[0]?.[0] || 'N/A';

    // Find weakest topic (topic with lowest completion ratio)
    const topicTotals = await DSAProblem.aggregate([
      { $group: { _id: '$topic', total: { $sum: 1 } } },
    ]);
    const weakestTopic = topicTotals.reduce((worst, t) => {
      const solvedCount = topicBreakdown[t._id] || 0;
      const ratio = solvedCount / t.total;
      const worstRatio = (topicBreakdown[worst?._id] || 0) / (worst?.total || 1);
      return ratio < worstRatio ? t : worst;
    }, topicTotals[0]);

    const avgTime = solved.length > 0
      ? Math.round(solved.reduce((sum, p) => sum + (p.problemId.estimatedTime || 30), 0) / solved.length)
      : 0;

    res.json({
      success: true,
      stats: {
        totalSolved: solved.length,
        solvedEasy:   solved.filter(p => p.problemId.difficulty === 'Easy').length,
        solvedMedium: solved.filter(p => p.problemId.difficulty === 'Medium').length,
        solvedHard:   solved.filter(p => p.problemId.difficulty === 'Hard').length,
        currentStreak:  streakDoc?.currentStreak || 0,
        longestStreak:  streakDoc?.longestStreak || 0,
        totalActiveDays:streakDoc?.totalActiveDays || 0,
        avgEstimatedTime: avgTime,
        strongestTopic,
        weakestTopic: weakestTopic?._id || 'N/A',
        topicBreakdown,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
