const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getResumes, createResume, updateResume, analyzeResume, deleteResume } = require('../controllers/resume.controller');

router.use(protect);
router.get('/', getResumes);
router.post('/', createResume);
router.put('/:id', updateResume);
router.get('/:id/analyze', analyzeResume);
router.delete('/:id', deleteResume);

module.exports = router;
