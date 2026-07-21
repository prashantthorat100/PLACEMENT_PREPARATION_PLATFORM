const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getCompanies, getCompany, createCompany, updateCompany } = require('../controllers/company.controller');

router.use(protect);
router.get('/', getCompanies);
router.get('/:id', getCompany);
router.post('/', authorize('admin', 'recruiter'), createCompany);
router.put('/:id', authorize('admin', 'recruiter'), updateCompany);

module.exports = router;
