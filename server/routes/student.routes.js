const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getDashboard, getProfile, updateProfile,
  getApplications, createApplication, updateApplication, deleteApplication,
  addActivity,
  getLeaderboard,
  getNotifications, markNotificationRead, markAllNotificationsRead
} = require('../controllers/student.controller');

router.use(protect);
router.use(authorize('student'));

router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/applications', getApplications);
router.post('/applications', createApplication);
router.put('/applications/:id', updateApplication);
router.delete('/applications/:id', deleteApplication);
router.post('/activity', addActivity);

// Leaderboard
router.get('/leaderboard', getLeaderboard);

// Notifications
router.get('/notifications', getNotifications);
router.put('/notifications/read-all', markAllNotificationsRead);
router.put('/notifications/:id/read', markNotificationRead);

module.exports = router;
