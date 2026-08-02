const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  chat,
  getSessions,
  getHistory,
  clearHistory,
  clearAllHistory,
  regenerate,
  mockInterview,
  analyzeResume,
} = require('../controllers/ai.controller');

router.use(protect);
router.use(authorize('student'));

router.post('/chat', chat);
router.post('/regenerate', regenerate);
router.get('/sessions', getSessions);
router.get('/history/:sessionId', getHistory);
router.delete('/history/:sessionId', clearHistory);
router.delete('/history', clearAllHistory);

// Mock Interview (SSE streaming)
router.post('/mock-interview', mockInterview);

// AI Resume Analysis (Gemini-powered)
router.post('/analyze-resume', analyzeResume);

module.exports = router;
