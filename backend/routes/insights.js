const express = require('express');
const router = express.Router();
const {
  getInsights,
  generateInsight,
  generateAutomatedInsights,
  deleteInsight
} = require('../controllers/insightController');

// GET /api/insights - Get all insights
router.get('/', getInsights);

// POST /api/insights/generate - Generate new AI insight
router.post('/generate', generateInsight);

// POST /api/insights/automated - Generate automated insights
router.post('/automated', generateAutomatedInsights);

// DELETE /api/insights/:id - Delete insight
router.delete('/:id', deleteInsight);

module.exports = router;
