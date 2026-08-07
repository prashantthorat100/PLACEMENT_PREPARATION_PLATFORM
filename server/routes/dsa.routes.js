const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getProblems,
  getTopics,
  getDashboard,
  getDaily,
  getCompanies,
  getCompanyProblems,
  toggleProgress,
  toggleBookmark,
  toggleRevision,
  saveNote,
  getBookmarks,
  getRevisions,
  getStats,
} = require('../controllers/dsa.controller');

// All DSA routes are protected
router.use(protect);

// Read endpoints
router.get('/problems',          getProblems);
router.get('/topics',            getTopics);
router.get('/dashboard',         getDashboard);
router.get('/daily',             getDaily);
router.get('/companies',         getCompanies);
router.get('/company/:name',     getCompanyProblems);
router.get('/bookmarks',         getBookmarks);
router.get('/revision',          getRevisions);
router.get('/stats',             getStats);

// Write endpoints
router.post('/progress/:problemId', toggleProgress);
router.post('/bookmark/:problemId', toggleBookmark);
router.post('/revision/:problemId', toggleRevision);
router.post('/note/:problemId',     saveNote);

module.exports = router;
