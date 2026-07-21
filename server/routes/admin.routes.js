const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getStats, getStudents, toggleStudentStatus } = require('../controllers/admin.controller');

router.use(protect, authorize('admin'));
router.get('/stats', getStats);
router.get('/students', getStudents);
router.put('/students/:id/activate', toggleStudentStatus);

module.exports = router;
