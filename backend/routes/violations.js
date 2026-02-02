const express = require('express');
const router = express.Router();
const {
  getViolations,
  getViolation,
  createViolation,
  updateViolation,
  deleteViolation,
  getViolationStats
} = require('../controllers/violationController');

// GET /api/violations - Get all violations
router.get('/', getViolations);

// GET /api/violations/stats - Get violation statistics
router.get('/stats', getViolationStats);

// GET /api/violations/:id - Get single violation
router.get('/:id', getViolation);

// POST /api/violations - Create new violation
router.post('/', createViolation);

// PUT /api/violations/:id - Update violation
router.put('/:id', updateViolation);

// DELETE /api/violations/:id - Delete violation
router.delete('/:id', deleteViolation);

module.exports = router;
