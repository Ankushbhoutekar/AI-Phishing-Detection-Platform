const express = require('express');
const router = express.Router();
const { scanURL, scanEmail, getScanHistory, getStats, getScanById } = require('../controllers/scanController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/url', scanURL);
router.post('/email', scanEmail);
router.get('/history', getScanHistory);
router.get('/stats', getStats);
router.get('/:id', getScanById);

module.exports = router;
