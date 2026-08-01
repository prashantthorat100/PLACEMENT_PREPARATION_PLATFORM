const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getRoadmap,
  generateRoadmap,
  toggleTaskCompletion
} = require('../controllers/roadmap.controller');

router.use(protect);
router.use(authorize('student'));

router.get('/', getRoadmap);
router.post('/generate', generateRoadmap);
router.put('/toggle-task', toggleTaskCompletion);

module.exports = router;
