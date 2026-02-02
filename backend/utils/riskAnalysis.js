const moment = require('moment');

const calculateRiskScore = (violations, location) => {
  if (!violations || violations.length === 0) {
    return {
      location: {
        ...location,
        address: location.address || 'Unknown Location'
      },
      riskLevel: 'low',
      riskScore: 0,
      factors: ['No recent violations'],
      timeWindow: {
        start: moment().subtract(7, 'days').toDate(),
        end: new Date()
      },
      recommendations: ['Continue monitoring']
    };
  }

  // Calculate base risk score
  let riskScore = 0;
  const factors = [];
  const recommendations = [];

  // Factor 1: Violation count
  const violationCount = violations.length;
  riskScore += Math.min(violationCount * 5, 40);
  if (violationCount > 10) {
    factors.push('High violation frequency');
    recommendations.push('Increase enforcement presence');
  }

  // Factor 2: Severity distribution
  const highSeverityCount = violations.filter(v => v.severity === 'high').length;
  const mediumSeverityCount = violations.filter(v => v.severity === 'medium').length;
  
  riskScore += (highSeverityCount * 15) + (mediumSeverityCount * 8);
  if (highSeverityCount > 3) {
    factors.push('Multiple high-severity violations');
    recommendations.push('Implement traffic calming measures');
  }

  // Factor 3: Violation type diversity
  const violationTypes = new Set(violations.map(v => v.violationType));
  riskScore += violationTypes.size * 5;
  if (violationTypes.size > 3) {
    factors.push('Multiple types of violations');
    recommendations.push('Conduct comprehensive traffic safety audit');
  }

  // Factor 4: Time concentration
  const timeGroups = groupViolationsByTime(violations);
  const peakHourViolations = Math.max(...Object.values(timeGroups));
  if (peakHourViolations > violationCount * 0.4) {
    riskScore += 10;
    factors.push('Concentrated violations during peak hours');
    recommendations.push('Targeted enforcement during peak hours');
  }

  // Factor 5: Recent trend (increasing/decreasing)
  const trend = calculateTrend(violations);
  if (trend > 0.2) {
    riskScore += 15;
    factors.push('Increasing violation trend');
    recommendations.push('Immediate intervention required');
  } else if (trend < -0.2) {
    riskScore -= 10;
    factors.push('Decreasing violation trend');
  }

  // Cap risk score at 100
  riskScore = Math.min(Math.max(riskScore, 0), 100);

  // Determine risk level
  let riskLevel;
  if (riskScore >= 80) {
    riskLevel = 'critical';
  } else if (riskScore >= 60) {
    riskLevel = 'high';
  } else if (riskScore >= 40) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'low';
  }

  // Add default recommendations if none
  if (recommendations.length === 0) {
    recommendations.push('Continue monitoring traffic patterns');
  }

  return {
    location: {
      ...location,
      address: location.address || 'Unknown Location'
    },
    riskLevel,
    riskScore,
    factors,
    timeWindow: {
      start: moment().subtract(7, 'days').toDate(),
      end: new Date()
    },
    recommendations
  };
};

const groupViolationsByTime = (violations) => {
  const groups = {};
  violations.forEach(violation => {
    const hour = moment(violation.timestamp).hour();
    groups[hour] = (groups[hour] || 0) + 1;
  });
  return groups;
};

const calculateTrend = (violations) => {
  if (violations.length < 2) return 0;

  const sortedViolations = violations.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const midPoint = Math.floor(sortedViolations.length / 2);
  
  const firstHalf = sortedViolations.slice(0, midPoint);
  const secondHalf = sortedViolations.slice(midPoint);
  
  const firstHalfRate = firstHalf.length / (midPoint || 1);
  const secondHalfRate = secondHalf.length / (sortedViolations.length - midPoint || 1);
  
  return (secondHalfRate - firstHalfRate) / (firstHalfRate || 1);
};

const identifyRiskFactors = (violations) => {
  const factors = [];
  
  // Check for specific violation patterns
  const speedingViolations = violations.filter(v => v.violationType === 'speeding');
  if (speedingViolations.length > violations.length * 0.5) {
    factors.push('High incidence of speeding violations');
  }
  
  const redLightViolations = violations.filter(v => v.violationType === 'red_light');
  if (redLightViolations.length > 3) {
    factors.push('Multiple red light violations detected');
  }
  
  // Check for repeat offenders
  const licensePlates = violations.map(v => v.vehicleInfo.licensePlate);
  const uniquePlates = new Set(licensePlates);
  if (uniquePlates.size < licensePlates.length * 0.7) {
    factors.push('Repeat offenders in the area');
  }
  
  return factors;
};

module.exports = {
  calculateRiskScore,
  identifyRiskFactors,
  calculateTrend,
  groupViolationsByTime
};
