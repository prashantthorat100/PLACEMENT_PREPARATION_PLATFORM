const Roadmap = require('../models/Roadmap');
const Student = require('../models/Student');

// Static templates base generator
const generatePersonalizedPhases = (role, company) => {
  const isProduct = ['Google', 'Amazon', 'Microsoft', 'Adobe', 'Atlassian', 'Salesforce', 'Walmart', 'NVIDIA', 'Flipkart', 'Oracle'].includes(company);
  
  const phases = [];

  // Phase 1: Programming Basics
  const progLang = ['AI Engineer', 'Machine Learning Engineer', 'Data Scientist', 'Data Analyst'].includes(role) ? 'Python' : 'Java/C++';
  phases.push({
    title: `Master ${progLang} Foundations`,
    status: 'unlocked',
    estimatedWeeks: 3,
    difficulty: 'Easy',
    resources: [
      { name: `${progLang} Basics Course`, url: 'https://www.youtube.com/results?search_query=programming+basics', type: 'video' },
      { name: 'OOPs Concepts Guide', url: 'https://geeksforgeeks.org', type: 'article' }
    ],
    problems: [
      { name: 'Reverse an Array', difficulty: 'Easy', url: 'https://leetcode.com', completed: false },
      { name: 'Check Palindrome', difficulty: 'Easy', url: 'https://leetcode.com', completed: false }
    ]
  });

  // Phase 2: DSA Core
  phases.push({
    title: 'Data Structures & Algorithms Core',
    status: 'locked',
    estimatedWeeks: 6,
    difficulty: 'Medium',
    resources: [
      { name: 'DSA Complete Tutorial Playlist', url: 'https://youtube.com', type: 'video' },
      { name: 'Recursion and Backtracking Guide', url: 'https://leetcode.com/discuss', type: 'article' }
    ],
    problems: [
      { name: 'Two Sum problem', difficulty: 'Easy', url: 'https://leetcode.com', completed: false },
      { name: 'Reverse Linked List', difficulty: 'Medium', url: 'https://leetcode.com', completed: false },
      { name: 'Binary Tree Level Order Traversal', difficulty: 'Medium', url: 'https://leetcode.com', completed: false }
    ]
  });

  // Phase 3: Specialization Frameworks
  let specializationTitle = 'Web Development & APIs';
  let specializationResources = [
    { name: 'Modern Web Development Course', url: 'https://youtube.com', type: 'video' }
  ];
  if (role.includes('Frontend')) {
    specializationTitle = 'Frontend Architecture & React';
    specializationResources = [{ name: 'React State Management Guide', url: 'https://react.dev', type: 'documentation' }];
  } else if (role.includes('Backend')) {
    specializationTitle = 'Database Scaling & APIs';
    specializationResources = [{ name: 'Node.js/Spring Boot API Guide', url: 'https://youtube.com', type: 'video' }];
  } else if (role.includes('AI') || role.includes('Machine Learning')) {
    specializationTitle = 'Machine Learning Pipelines';
    specializationResources = [{ name: 'Intro to Pandas & PyTorch', url: 'https://pytorch.org', type: 'documentation' }];
  }
  phases.push({
    title: specializationTitle,
    status: 'locked',
    estimatedWeeks: 4,
    difficulty: 'Medium',
    resources: specializationResources,
    problems: [
      { name: 'Create simple REST API CRUD app', difficulty: 'Medium', url: 'https://github.com', completed: false }
    ]
  });

  // Phase 4: Core CS Fundamentals (Aptitude & OOPs)
  phases.push({
    title: 'CS Core: Operating Systems, DBMS & SQL',
    status: 'locked',
    estimatedWeeks: 3,
    difficulty: 'Easy',
    resources: [
      { name: 'SQL Query Complete Playlist', url: 'https://youtube.com', type: 'video' },
      { name: 'Operating Systems Gate Lectures', url: 'https://youtube.com', type: 'video' }
    ],
    problems: [
      { name: 'Find Nth Highest Salary SQL', difficulty: 'Medium', url: 'https://leetcode.com', completed: false }
    ]
  });

  // Phase 5: High Tier Scaling (Product exclusive)
  if (isProduct) {
    phases.push({
      title: 'System Design & Scalability (L1)',
      status: 'locked',
      estimatedWeeks: 4,
      difficulty: 'Hard',
      resources: [
        { name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'documentation' },
        { name: 'Scale from 1 to 10M Users Guide', url: 'https://youtube.com', type: 'video' }
      ],
      problems: [
        { name: 'Design URL Shortener API', difficulty: 'Medium', url: 'https://github.com', completed: false },
        { name: 'Design Chat Messenger System', difficulty: 'Hard', url: 'https://github.com', completed: false }
      ]
    });
  }

  // Phase 6: Mock Interviews & Behavioral Prep
  phases.push({
    title: `Mock Interviews tailored to ${company} Pattern`,
    status: 'locked',
    estimatedWeeks: 2,
    difficulty: 'Hard',
    resources: [
      { name: `${company} Interview Experience QA`, url: 'https://geeksforgeeks.org', type: 'article' },
      { name: 'Behavioral prep: STAR Method', url: 'https://youtube.com', type: 'video' }
    ],
    problems: [
      { name: `Complete 1 Mock coding interview for ${company}`, difficulty: 'Hard', url: 'https://leetcode.com', completed: false }
    ]
  });

  return phases;
};

// @route GET /api/roadmap
exports.getRoadmap = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const roadmap = await Roadmap.findOne({ studentId: student._id });
    res.json({ success: true, roadmap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/roadmap/generate
exports.generateRoadmap = async (req, res) => {
  const { targetRole, targetCompany } = req.body;
  
  if (!targetRole || !targetCompany) {
    return res.status(400).json({ success: false, message: 'targetRole and targetCompany are required' });
  }

  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    // Remove existing roadmap if exists
    await Roadmap.deleteOne({ studentId: student._id });

    // Generate phases
    const phases = generatePersonalizedPhases(targetRole, targetCompany);

    const roadmap = await Roadmap.create({
      studentId: student._id,
      targetRole,
      targetCompany,
      phases
    });

    // Update target fields on student profile
    student.targetRoles = [targetRole];
    student.targetCompanies = [targetCompany];
    student.activeRoadmap = `${targetCompany} SDE Roadmap`;
    await student.save();

    res.status(201).json({ success: true, roadmap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/roadmap/toggle-task
exports.toggleTaskCompletion = async (req, res) => {
  const { phaseId, problemId } = req.body;

  try {
    const student = await Student.findOne({ userId: req.user._id });
    const roadmap = await Roadmap.findOne({ studentId: student._id });

    if (!roadmap) return res.status(404).json({ success: false, message: 'Roadmap not found' });

    const phase = roadmap.phases.id(phaseId);
    if (!phase) return res.status(404).json({ success: false, message: 'Phase not found' });

    const problem = phase.problems.id(problemId);
    if (!problem) return res.status(404).json({ success: false, message: 'Problem not found' });

    problem.completed = !problem.completed;

    // Recalculate phase completion
    const allProblemsDone = phase.problems.every(p => p.completed);
    phase.completed = allProblemsDone;
    phase.status = allProblemsDone ? 'completed' : 'unlocked';

    // Unlock next phase if this phase is completed
    if (allProblemsDone) {
      const idx = roadmap.phases.findIndex(p => p._id.toString() === phaseId);
      if (idx !== -1 && idx + 1 < roadmap.phases.length) {
        roadmap.phases[idx + 1].status = 'unlocked';
      }
    }

    // Recalculate overall progress
    const totalProblems = roadmap.phases.reduce((acc, curr) => acc + curr.problems.length, 0);
    const completedProblems = roadmap.phases.reduce((acc, curr) => acc + curr.problems.filter(p => p.completed).length, 0);
    roadmap.progress = Math.round((completedProblems / totalProblems) * 100);

    // Sync student readiness score on progress
    student.placementReadiness = Math.round(roadmap.progress * 0.8 + 20); // 20% base for profile completeness
    await student.save();

    await roadmap.save();
    res.json({ success: true, roadmap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
