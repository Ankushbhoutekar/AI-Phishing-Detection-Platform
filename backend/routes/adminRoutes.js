const express = require('express');
const router = express.Router();
const { getAllUsers, getAdminStats, getAllScans, toggleUserStatus, generateReport, getReports } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/users', getAllUsers);
router.get('/stats', getAdminStats);
router.get('/scans', getAllScans);
router.put('/users/:id/toggle', toggleUserStatus);
router.post('/reports/generate', generateReport);
router.get('/reports', getReports);

module.exports = router;
