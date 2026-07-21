const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getProblems, getProblem, runCode, submitSolution, getDailyChallenge } = require('../controllers/coding.controller');

router.use(protect);
router.get('/problems', getProblems);
router.get('/daily', getDailyChallenge);
router.get('/problems/:slug', getProblem);
router.post('/run', runCode);
router.post('/submit/:problemId', submitSolution);

module.exports = router;
