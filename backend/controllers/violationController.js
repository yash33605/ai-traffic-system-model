const Violation = require('../models/Violation');
const { validateViolation } = require('../utils/validation');

// Get all violations with filtering and pagination
const getViolations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      violationType,
      severity,
      status,
      startDate,
      endDate,
      sortBy = 'timestamp',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = {};
    if (violationType) filter.violationType = violationType;
    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const violations = await Violation.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Violation.countDocuments(filter);

    res.json({
      violations,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single violation by ID
const getViolation = async (req, res) => {
  try {
    const violation = await Violation.findById(req.params.id);
    if (!violation) {
      return res.status(404).json({ error: 'Violation not found' });
    }
    res.json(violation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create new violation
const createViolation = async (req, res) => {
  try {
    const { error } = validateViolation(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const violation = new Violation(req.body);
    await violation.save();
    
    res.status(201).json(violation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update violation
const updateViolation = async (req, res) => {
  try {
    const { error } = validateViolation(req.body, true);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const violation = await Violation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!violation) {
      return res.status(404).json({ error: 'Violation not found' });
    }

    res.json(violation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete violation
const deleteViolation = async (req, res) => {
  try {
    const violation = await Violation.findByIdAndDelete(req.params.id);
    if (!violation) {
      return res.status(404).json({ error: 'Violation not found' });
    }
    res.json({ message: 'Violation deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get violation statistics
const getViolationStats = async (req, res) => {
  try {
    const stats = await Violation.aggregate([
      {
        $group: {
          _id: null,
          totalViolations: { $sum: 1 },
          totalRevenue: { $sum: '$fine' },
          averageFine: { $avg: '$fine' },
          byType: {
            $push: {
              type: '$violationType',
              count: 1
            }
          },
          bySeverity: {
            $push: {
              severity: '$severity',
              count: 1
            }
          }
        }
      }
    ]);

    const hourlyStats = await Violation.aggregate([
      {
        $group: {
          _id: { $hour: '$timestamp' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      summary: stats[0] || {},
      hourly: hourlyStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getViolations,
  getViolation,
  createViolation,
  updateViolation,
  deleteViolation,
  getViolationStats
};
