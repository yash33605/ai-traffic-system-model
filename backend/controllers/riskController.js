const Risk = require('../models/Risk');
const Violation = require('../models/Violation');
const { calculateRiskScore } = require('../utils/riskAnalysis');

// Get all risks with filtering
const getRisks = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      riskLevel,
      isActive = true,
      sortBy = 'riskScore',
      sortOrder = 'desc'
    } = req.query;

    const filter = {};
    if (riskLevel) filter.riskLevel = riskLevel;
    filter.isActive = isActive === 'true';

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const risks = await Risk.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Risk.countDocuments(filter);

    res.json({
      risks,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Analyze risk for a specific location
const analyzeRisk = async (req, res) => {
  try {
    const { latitude, longitude, radius = 0.01 } = req.body;

    // Get violations in the area
    const violations = await Violation.find({
      'location.latitude': {
        $gte: latitude - radius,
        $lte: latitude + radius
      },
      'location.longitude': {
        $gte: longitude - radius,
        $lte: longitude + radius
      },
      timestamp: {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
      }
    });

    // Calculate risk score and factors
    const riskAnalysis = calculateRiskScore(violations, { latitude, longitude });

    // Create or update risk record
    const risk = await Risk.findOneAndUpdate(
      {
        'location.latitude': latitude,
        'location.longitude': longitude
      },
      {
        ...riskAnalysis,
        isActive: true
      },
      { upsert: true, new: true }
    );

    res.json(risk);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get high risk areas
const getHighRiskAreas = async (req, res) => {
  try {
    const highRiskAreas = await Risk.find({
      riskLevel: { $in: ['high', 'critical'] },
      isActive: true
    })
    .sort({ riskScore: -1 })
    .limit(20);

    res.json(highRiskAreas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update risk status
const updateRiskStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const risk = await Risk.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    if (!risk) {
      return res.status(404).json({ error: 'Risk not found' });
    }

    res.json(risk);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete risk
const deleteRisk = async (req, res) => {
  try {
    const risk = await Risk.findByIdAndDelete(req.params.id);
    if (!risk) {
      return res.status(404).json({ error: 'Risk not found' });
    }
    res.json({ message: 'Risk deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getRisks,
  analyzeRisk,
  getHighRiskAreas,
  updateRiskStatus,
  deleteRisk
};
