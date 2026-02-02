const express = require('express');
const router = express.Router();
const {
  getRisks,
  analyzeRisk,
  getHighRiskAreas,
  updateRiskStatus,
  deleteRisk
} = require('../controllers/riskController');

// GET /api/risks - Get all risks
router.get('/', getRisks);

// GET /api/risks/high-risk - Get high risk areas
router.get('/high-risk', getHighRiskAreas);

// POST /api/risks/analyze - Analyze risk for location
router.post('/analyze', analyzeRisk);

// PUT /api/risks/:id/status - Update risk status
router.put('/:id/status', updateRiskStatus);

// DELETE /api/risks/:id - Delete risk
router.delete('/:id', deleteRisk);

module.exports = router;
