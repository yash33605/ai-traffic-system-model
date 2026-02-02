const Insight = require('../models/Insight');
const Violation = require('../models/Violation');
const { generateAIInsight } = require('../utils/aiService');

// Get all insights
const getInsights = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      actionable,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (actionable) filter.actionable = actionable === 'true';

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const insights = await Insight.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Insight.countDocuments(filter);

    res.json({
      insights,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Generate new AI insight
const generateInsight = async (req, res) => {
  try {
    const { query, type = 'pattern' } = req.body;

    // Get relevant data for AI analysis
    const recentViolations = await Violation.find({
      timestamp: {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    })
    .sort({ timestamp: -1 })
    .limit(100);

    // Generate insight using AI service
    const aiInsight = await generateAIInsight(query, recentViolations, type);

    // Save to database
    const insight = new Insight({
      ...aiInsight,
      type,
      tags: extractTags(query)
    });

    await insight.save();
    res.status(201).json(insight);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Generate automated insights
const generateAutomatedInsights = async (req, res) => {
  try {
    const insights = [];

    // Pattern 1: Peak violation times
    const peakTimes = await Violation.aggregate([
      {
        $match: {
          timestamp: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: { $hour: '$timestamp' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 3 }
    ]);

    if (peakTimes.length > 0) {
      insights.push({
        type: 'pattern',
        title: 'Peak Violation Hours Identified',
        description: `Most violations occur between ${peakTimes[0]._id}:00-${peakTimes[0]._id + 1}:00. Consider increased monitoring during these hours.`,
        confidence: 0.85,
        actionable: true,
        category: 'violation_patterns'
      });
    }

    // Pattern 2: High risk locations
    const highRiskLocations = await Violation.aggregate([
      {
        $match: {
          timestamp: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: '$location.address',
          count: { $sum: 1 },
          severity: { 
            $avg: { 
              $cond: [
                { $eq: ['$severity', 'high'] }, 
                3, 
                { $cond: [{ $eq: ['$severity', 'medium'] }, 2, 1] }
              ] 
            } 
          }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    if (highRiskLocations.length > 0) {
      insights.push({
        type: 'recommendation',
        title: 'High Risk Locations Identified',
        description: `${highRiskLocations[0]._id} has the highest violation count. Consider deploying additional traffic enforcement resources here.`,
        confidence: 0.90,
        actionable: true,
        category: 'risk_assessment'
      });
    }

    // Pattern 3: Violation type trends
    const typeTrends = await Violation.aggregate([
      {
        $match: {
          timestamp: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: '$violationType',
          count: { $sum: 1 },
          avgFine: { $avg: '$fine' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    if (typeTrends.length > 0) {
      insights.push({
        type: 'pattern',
        title: 'Common Violation Types',
        description: `${typeTrends[0]._id.replace('_', ' ')} violations are most frequent. Targeted awareness campaigns could help reduce these incidents.`,
        confidence: 0.80,
        actionable: true,
        category: 'violation_patterns'
      });
    }

    // Save insights to database
    const savedInsights = await Promise.all(
      insights.map(insight => {
        const newInsight = new Insight(insight);
        return newInsight.save();
      })
    );

    res.json(savedInsights);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete insight
const deleteInsight = async (req, res) => {
  try {
    const insight = await Insight.findByIdAndDelete(req.params.id);
    if (!insight) {
      return res.status(404).json({ error: 'Insight not found' });
    }
    res.json({ message: 'Insight deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Helper function to extract tags from query
const extractTags = (query) => {
  const keywords = ['traffic', 'violation', 'risk', 'safety', 'enforcement', 'pattern', 'trend'];
  return keywords.filter(keyword => query.toLowerCase().includes(keyword));
};

module.exports = {
  getInsights,
  generateInsight,
  generateAutomatedInsights,
  deleteInsight
};
