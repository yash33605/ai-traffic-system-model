const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const generateAIInsight = async (query, violations, type = 'pattern') => {
  try {
    // Prepare context data
    const contextData = prepareContextData(violations);
    
    // Construct prompt based on type
    const prompt = constructPrompt(query, contextData, type);
    
    // Generate insight using OpenAI
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI traffic analysis expert. Provide concise, actionable insights based on traffic violation data. Always respond with a JSON object containing title, description, confidence (0-1), and actionable (boolean) fields."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const insightText = response.choices[0].message.content;
    
    // Parse the response
    let insight;
    try {
      insight = JSON.parse(insightText);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      insight = {
        title: "Traffic Analysis Insight",
        description: insightText,
        confidence: 0.7,
        actionable: true
      };
    }

    // Validate and sanitize the insight
    return {
      title: insight.title || "Traffic Analysis Insight",
      description: insight.description || "Analysis completed based on available data.",
      confidence: Math.min(Math.max(insight.confidence || 0.7, 0), 1),
      actionable: Boolean(insight.actionable),
      category: 'violation_patterns'
    };
  } catch (error) {
    console.error('Error generating AI insight:', error);
    
    // Fallback insight
    return {
      title: "Analysis Error",
      description: "Unable to generate AI insight at this time. Please try again later.",
      confidence: 0.5,
      actionable: false,
      category: 'system'
    };
  }
};

const prepareContextData = (violations) => {
  if (!violations || violations.length === 0) {
    return "No violation data available for analysis.";
  }

  const summary = {
    totalViolations: violations.length,
    violationTypes: {},
    severityDistribution: { low: 0, medium: 0, high: 0 },
    locations: [],
    timeRange: {
      earliest: new Date(Math.min(...violations.map(v => new Date(v.timestamp)))),
      latest: new Date(Math.max(...violations.map(v => new Date(v.timestamp))))
    }
  };

  violations.forEach(violation => {
    // Count violation types
    summary.violationTypes[violation.violationType] = 
      (summary.violationTypes[violation.violationType] || 0) + 1;
    
    // Count severity
    summary.severityDistribution[violation.severity]++;
    
    // Collect unique locations
    if (summary.locations.length < 10) {
      summary.locations.push(violation.location.address);
    }
  });

  return JSON.stringify(summary, null, 2);
};

const constructPrompt = (query, contextData, type) => {
  const basePrompt = `
Query: ${query}

Traffic Violation Data:
${contextData}

Analysis Type: ${type}

Please analyze this traffic violation data and provide insights. Consider:
1. Patterns and trends
2. Risk factors
3. Recommendations for improvement
4. Statistical significance

Respond with a JSON object containing:
- title: Brief descriptive title
- description: Detailed analysis and recommendations
- confidence: Confidence level (0-1)
- actionable: Whether this insight can be acted upon
`;

  switch (type) {
    case 'pattern':
      return basePrompt + "\nFocus specifically on identifying patterns, trends, and recurring behaviors in the data.";
    
    case 'prediction':
      return basePrompt + "\nFocus on predicting future trends and potential risk areas based on current patterns.";
    
    case 'recommendation':
      return basePrompt + "\nFocus on providing specific, actionable recommendations to improve traffic safety and reduce violations.";
    
    default:
      return basePrompt;
  }
};

// Generate insights using machine learning (simplified version)
const generateMLInsight = async (violations) => {
  try {
    // Simple clustering for violation hotspots
    const hotspots = identifyHotspots(violations);
    
    // Time-based pattern analysis
    const timePatterns = analyzeTimePatterns(violations);
    
    // Severity correlation
    const severityCorrelations = analyzeSeverityCorrelations(violations);
    
    return {
      hotspots,
      timePatterns,
      severityCorrelations
    };
  } catch (error) {
    console.error('Error in ML analysis:', error);
    return null;
  }
};

const identifyHotspots = (violations) => {
  const locationGroups = {};
  
  violations.forEach(violation => {
    const key = `${Math.round(violation.location.latitude * 1000)},${Math.round(violation.location.longitude * 1000)}`;
    if (!locationGroups[key]) {
      locationGroups[key] = {
        location: violation.location,
        violations: [],
        count: 0
      };
    }
    locationGroups[key].violations.push(violation);
    locationGroups[key].count++;
  });
  
  // Return top 5 hotspots
  return Object.values(locationGroups)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map(spot => ({
      address: spot.location.address,
      count: spot.count,
      latitude: spot.location.latitude,
      longitude: spot.location.longitude
    }));
};

const analyzeTimePatterns = (violations) => {
  const hourlyDistribution = {};
  const dailyDistribution = {};
  
  violations.forEach(violation => {
    const date = new Date(violation.timestamp);
    const hour = date.getHours();
    const day = date.getDay();
    
    hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;
    dailyDistribution[day] = (dailyDistribution[day] || 0) + 1;
  });
  
  // Find peak hours
  const peakHours = Object.entries(hourlyDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
    .map(([hour, count]) => ({ hour: parseInt(hour), count }));
  
  // Find peak days
  const peakDays = Object.entries(dailyDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
    .map(([day, count]) => ({ 
      day: parseInt(day), 
      dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day],
      count 
    }));
  
  return {
    hourlyDistribution,
    dailyDistribution,
    peakHours,
    peakDays
  };
};

const analyzeSeverityCorrelations = (violations) => {
  const correlations = {};
  
  violations.forEach(violation => {
    const type = violation.violationType;
    if (!correlations[type]) {
      correlations[type] = { low: 0, medium: 0, high: 0, total: 0 };
    }
    correlations[type][violation.severity]++;
    correlations[type].total++;
  });
  
  // Calculate percentages
  Object.keys(correlations).forEach(type => {
    const total = correlations[type].total;
    correlations[type].lowPercent = (correlations[type].low / total) * 100;
    correlations[type].mediumPercent = (correlations[type].medium / total) * 100;
    correlations[type].highPercent = (correlations[type].high / total) * 100;
  });
  
  return correlations;
};

module.exports = {
  generateAIInsight,
  generateMLInsight,
  identifyHotspots,
  analyzeTimePatterns,
  analyzeSeverityCorrelations
};
