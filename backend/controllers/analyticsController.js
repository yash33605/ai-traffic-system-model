const Violation = require('../models/Violation');
const Risk = require('../models/Risk');
const moment = require('moment');

// Get comprehensive analytics
const getAnalytics = async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;
    
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    // Basic statistics
    const totalViolations = await Violation.countDocuments({
      timestamp: { $gte: startDate, $lte: endDate }
    });

    const revenueGenerated = await Violation.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate, $lte: endDate },
          status: 'paid'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$fine' }
        }
      }
    ]);

    const averageFine = await Violation.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          avgFine: { $avg: '$fine' }
        }
      }
    ]);

    // Violations by type
    const violationsByType = await Violation.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$violationType',
          count: { $sum: 1 }
        }
      }
    ]);

    // Violations by hour
    const violationsByHour = await Violation.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $hour: '$timestamp' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Violations by day
    const violationsByDay = await Violation.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            day: { $dayOfMonth: '$timestamp' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day'
            }
          },
          count: 1
        }
      },
      { $sort: { date: 1 } }
    ]);

    // High risk areas
    const highRiskAreas = await Risk.find({
      isActive: true,
      riskLevel: { $in: ['high', 'critical'] }
    })
    .select('location.address riskScore riskLevel')
    .lean();

    // Format the response
    const analytics = {
      totalViolations,
      violationsByType: violationsByType.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      violationsByHour: violationsByHour.map(item => ({
        hour: item._id,
        count: item.count
      })),
      violationsByDay: violationsByDay.map(item => ({
        day: moment(item.date).format('YYYY-MM-DD'),
        count: item.count
      })),
      highRiskAreas: highRiskAreas.map(area => ({
        location: area.location.address,
        riskScore: area.riskScore,
        violationCount: Math.floor(area.riskScore / 10) // Estimated
      })),
      revenueGenerated: revenueGenerated[0]?.total || 0,
      averageFine: averageFine[0]?.avgFine || 0
    };

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get real-time statistics
const getRealTimeStats = async (req, res) => {
  try {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [
      lastHourViolations,
      last24HourViolations,
      activeRisks,
      pendingViolations
    ] = await Promise.all([
      Violation.countDocuments({
        timestamp: { $gte: oneHourAgo }
      }),
      Violation.countDocuments({
        timestamp: { $gte: twentyFourHoursAgo }
      }),
      Risk.countDocuments({
        isActive: true,
        riskLevel: { $in: ['high', 'critical'] }
      }),
      Violation.countDocuments({
        status: 'pending'
      })
    ]);

    res.json({
      lastHourViolations,
      last24HourViolations,
      activeRisks,
      pendingViolations,
      timestamp: now.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get trends analysis
const getTrends = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const trends = await Violation.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$timestamp'
              }
            },
            type: '$violationType'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.date',
          violations: {
            $push: {
              type: '$_id.type',
              count: '$count'
            }
          },
          total: { $sum: '$count' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(trends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getAnalytics,
  getRealTimeStats,
  getTrends
};
