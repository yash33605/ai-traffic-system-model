const express = require('express');
const router = express.Router();
const {
  getAnalytics,
  getRealTimeStats,
  getTrends
} = require('../controllers/analyticsController');

// GET /api/analytics - Get comprehensive analytics
router.get('/', getAnalytics);

// GET /api/analytics/realtime - Get real-time statistics
router.get('/realtime', getRealTimeStats);

// GET /api/analytics/trends - Get trends analysis
router.get('/trends', getTrends);

module.exports = router;
