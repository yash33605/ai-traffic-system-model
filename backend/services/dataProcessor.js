const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { MongoClient } = require('mongodb');

class TrafficDataProcessor {
  constructor() {
    this.mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    this.dbName = 'traffic_management';
    this.collectionName = 'traffic_violations';
    this.riskCollectionName = 'risk_zones';
    this.insightsCollectionName = 'ai_insights';
    this.client = null;
    this.db = null;
  }

  async connect() {
    try {
      this.client = new MongoClient(this.mongoUri);
      await this.client.connect();
      this.db = this.client.db(this.dbName);
      console.log('✅ Connected to MongoDB');
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      throw error;
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.close();
      console.log('✅ Disconnected from MongoDB');
    }
  }

  // Read CSV file and parse traffic data
  async readTrafficData() {
    const csvPath = path.join(__dirname, '../data/traffic_data.csv');
    const violations = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (row) => {
          // Parse and validate data
          const violation = {
            id: this.generateId(),
            location: {
              address: row.location,
              city: row.city,
              state: row.state,
              latitude: parseFloat(row.latitude),
              longitude: parseFloat(row.longitude)
            },
            violationType: row.violationType,
            severity: parseInt(row.severity),
            timestamp: new Date(row.timestamp),
            vehicleType: row.vehicleType,
            weather: row.weather,
            roadCondition: row.roadCondition,
            processed: false,
            riskScore: 0,
            createdAt: new Date()
          };
          violations.push(violation);
        })
        .on('end', () => {
          console.log(`📊 Read ${violations.length} traffic violations from CSV`);
          resolve(violations);
        })
        .on('error', (error) => {
          console.error('❌ Error reading CSV:', error);
          reject(error);
        });
    });
  }

  // Insert new records into database
  async insertTrafficRecords(violations) {
    try {
      const collection = this.db.collection(this.collectionName);
      
      // Check for existing records to avoid duplicates
      const existingRecords = await collection.find({
        'location.address': { $in: violations.map(v => v.location.address) },
        timestamp: { $in: violations.map(v => v.timestamp) }
      }).toArray();

      const existingKeys = new Set(
        existingRecords.map(r => `${r.location.address}-${r.timestamp.getTime()}`)
      );

      const newViolations = violations.filter(v => 
        !existingKeys.has(`${v.location.address}-${v.timestamp.getTime()}`)
      );

      if (newViolations.length > 0) {
        await collection.insertMany(newViolations);
        console.log(`✅ Inserted ${newViolations.length} new traffic records`);
        return newViolations;
      } else {
        console.log('ℹ️ No new records to insert');
        return [];
      }
    } catch (error) {
      console.error('❌ Error inserting traffic records:', error);
      throw error;
    }
  }

  // ML Risk Detection Algorithm
  async detectRiskZones(violations) {
    try {
      const riskZones = [];
      const locationGroups = {};

      // Group violations by location
      violations.forEach(violation => {
        const key = `${violation.location.latitude.toFixed(4)}-${violation.location.longitude.toFixed(4)}`;
        if (!locationGroups[key]) {
          locationGroups[key] = {
            location: violation.location,
            violations: [],
            totalSeverity: 0,
            violationTypes: new Set(),
            vehicleTypes: new Set()
          };
        }
        locationGroups[key].violations.push(violation);
        locationGroups[key].totalSeverity += violation.severity;
        locationGroups[key].violationTypes.add(violation.violationType);
        locationGroups[key].vehicleTypes.add(violation.vehicleType);
      });

      // Calculate risk scores for each location
      Object.values(locationGroups).forEach(group => {
        const violationCount = group.violations.length;
        const avgSeverity = group.totalSeverity / violationCount;
        const typeVariety = group.violationTypes.size;
        const vehicleVariety = group.vehicleTypes.size;

        // ML Risk Score Calculation
        let riskScore = 0;
        
        // Base score from violation count
        riskScore += Math.min(violationCount * 10, 50);
        
        // Severity multiplier
        riskScore += avgSeverity * 8;
        
        // Type variety bonus (more types = higher risk)
        riskScore += typeVariety * 5;
        
        // Vehicle variety bonus
        riskScore += vehicleVariety * 3;
        
        // Time-based risk (recent violations weigh more)
        const now = new Date();
        const recentViolations = group.violations.filter(v => 
          (now - v.timestamp) < (24 * 60 * 60 * 1000) // Last 24 hours
        );
        riskScore += recentViolations.length * 15;

        // Weather and road condition factors
        const adverseWeather = group.violations.filter(v => 
          v.weather !== 'Clear'
        ).length;
        riskScore += adverseWeather * 10;

        const poorRoadCondition = group.violations.filter(v => 
          v.roadCondition !== 'Dry'
        ).length;
        riskScore += poorRoadCondition * 8;

        // Cap the risk score at 100
        riskScore = Math.min(Math.round(riskScore), 100);

        // Determine risk level
        let riskLevel;
        if (riskScore >= 80) riskLevel = 'critical';
        else if (riskScore >= 60) riskLevel = 'high';
        else if (riskScore >= 40) riskLevel = 'medium';
        else riskLevel = 'low';

        // Identify risk factors
        const factors = [];
        if (violationCount > 5) factors.push('High violation frequency');
        if (avgSeverity > 3.5) factors.push('Severe violations common');
        if (typeVariety > 3) factors.push('Multiple violation types');
        if (recentViolations.length > 3) factors.push('Recent activity spike');
        if (adverseWeather > 0) factors.push('Adverse weather conditions');
        if (poorRoadCondition > 0) factors.push('Poor road conditions');

        // Generate recommendations
        const recommendations = [];
        if (riskScore >= 80) {
          recommendations.push('Deploy traffic police immediately');
          recommendations.push('Install speed cameras');
        }
        if (typeVariety > 3) {
          recommendations.push('Conduct comprehensive traffic survey');
        }
        if (avgSeverity > 3.5) {
          recommendations.push('Increase fines and penalties');
        }
        if (adverseWeather > 0) {
          recommendations.push('Improve road drainage');
        }
        if (poorRoadCondition > 0) {
          recommendations.push('Road maintenance required');
        }

        riskZones.push({
          id: this.generateId(),
          location: group.location,
          riskScore,
          riskLevel,
          factors,
          recommendations,
          violationCount,
          avgSeverity: Math.round(avgSeverity * 10) / 10,
          timeWindow: {
            start: new Date(Date.now() - 24 * 60 * 60 * 1000),
            end: new Date()
          },
          detectedAt: new Date(),
          violations: group.violations.map(v => v.id)
        });
      });

      console.log(`🔍 Detected ${riskZones.length} risk zones`);
      return riskZones;
    } catch (error) {
      console.error('❌ Error detecting risk zones:', error);
      throw error;
    }
  }

  // Generate AI Insights
  async generateAIInsights(riskZones, violations) {
    try {
      const insights = [];

      // Analyze violation patterns
      const violationTypes = {};
      const cityStats = {};
      const hourlyStats = {};

      violations.forEach(v => {
        // Count violation types
        violationTypes[v.violationType] = (violationTypes[v.violationType] || 0) + 1;
        
        // City statistics
        if (!cityStats[v.location.city]) {
          cityStats[v.location.city] = { count: 0, severity: 0 };
        }
        cityStats[v.location.city].count++;
        cityStats[v.location.city].severity += v.severity;
        
        // Hourly statistics
        const hour = v.timestamp.getHours();
        hourlyStats[hour] = (hourlyStats[hour] || 0) + 1;
      });

      // Generate insights based on patterns

      // 1. Most common violation type
      const topViolation = Object.entries(violationTypes)
        .sort(([,a], [,b]) => b - a)[0];
      
      if (topViolation) {
        insights.push({
          id: this.generateId(),
          type: 'pattern',
          title: `High ${topViolation[0]} Activity`,
          description: `${topViolation[0]} is the most common violation with ${topViolation[1]} cases. Targeted enforcement recommended.`,
          confidence: 0.85,
          actionable: true,
          severity: topViolation[1] > 20 ? 'high' : 'medium',
          createdAt: new Date(),
          data: {
            violationType: topViolation[0],
            count: topViolation[1]
          }
        });
      }

      // 2. City with highest risk
      const highRiskCity = Object.entries(cityStats)
        .map(([city, stats]) => ({
          city,
          avgSeverity: stats.severity / stats.count,
          count: stats.count
        }))
        .sort((a, b) => b.avgSeverity - a.avgSeverity)[0];

      if (highRiskCity) {
        insights.push({
          id: this.generateId(),
          type: 'alert',
          title: `${highRiskCity.city} High Risk Area`,
          description: `${highRiskCity.city} shows highest average severity (${highRiskCity.avgSeverity.toFixed(1)}) with ${highRiskCity.count} violations.`,
          confidence: 0.90,
          actionable: true,
          severity: highRiskCity.avgSeverity > 3.5 ? 'high' : 'medium',
          createdAt: new Date(),
          data: highRiskCity
        });
      }

      // 3. Peak hour analysis
      const peakHour = Object.entries(hourlyStats)
        .sort(([,a], [,b]) => b - a)[0];
      
      if (peakHour) {
        insights.push({
          id: this.generateId(),
          type: 'recommendation',
          title: `Peak Hour Enforcement at ${peakHour[0]}:00`,
          description: `Maximum violations occur at ${peakHour[0]}:00 with ${peakHour[1]} cases. Increase police presence during this time.`,
          confidence: 0.88,
          actionable: true,
          severity: peakHour[1] > 15 ? 'high' : 'medium',
          createdAt: new Date(),
          data: {
            hour: parseInt(peakHour[0]),
            count: peakHour[1]
          }
        });
      }

      // 4. Risk zone patterns
      const criticalZones = riskZones.filter(z => z.riskLevel === 'critical');
      if (criticalZones.length > 0) {
        insights.push({
          id: this.generateId(),
          type: 'warning',
          title: `${criticalZones.length} Critical Risk Zones Detected`,
          description: `Immediate action required in ${criticalZones.length} critical risk zones. Average risk score: ${Math.round(criticalZones.reduce((sum, z) => sum + z.riskScore, 0) / criticalZones.length)}.`,
          confidence: 0.95,
          actionable: true,
          severity: 'high',
          createdAt: new Date(),
          data: {
            criticalZones: criticalZones.length,
            avgRiskScore: Math.round(criticalZones.reduce((sum, z) => sum + z.riskScore, 0) / criticalZones.length)
          }
        });
      }

      // 5. Weather impact analysis
      const weatherViolations = violations.filter(v => v.weather !== 'Clear');
      if (weatherViolations.length > violations.length * 0.3) {
        insights.push({
          id: this.generateId(),
          type: 'pattern',
          title: 'Weather Impact on Violations',
          description: `${weatherViolations.length} violations occurred during adverse weather conditions. Consider weather-aware traffic management.`,
          confidence: 0.82,
          actionable: true,
          severity: 'medium',
          createdAt: new Date(),
          data: {
            weatherViolations: weatherViolations.length,
            totalViolations: violations.length,
            percentage: Math.round((weatherViolations.length / violations.length) * 100)
          }
        });
      }

      console.log(`🧠 Generated ${insights.length} AI insights`);
      return insights;
    } catch (error) {
      console.error('❌ Error generating AI insights:', error);
      throw error;
    }
  }

  // Save risk zones to database
  async saveRiskZones(riskZones) {
    try {
      const collection = this.db.collection(this.riskCollectionName);
      
      // Update existing risk zones or insert new ones
      for (const riskZone of riskZones) {
        await collection.replaceOne(
          { 
            'location.latitude': riskZone.location.latitude,
            'location.longitude': riskZone.location.longitude
          },
          riskZone,
          { upsert: true }
        );
      }
      
      console.log(`✅ Saved ${riskZones.length} risk zones to database`);
    } catch (error) {
      console.error('❌ Error saving risk zones:', error);
      throw error;
    }
  }

  // Save AI insights to database
  async saveAIInsights(insights) {
    try {
      const collection = this.db.collection(this.insightsCollectionName);
      
      // Insert new insights
      if (insights.length > 0) {
        await collection.insertMany(insights);
        console.log(`✅ Saved ${insights.length} AI insights to database`);
      }

      // Keep only last 100 insights
      await collection.deleteMany(
        { createdAt: { $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }
      );
    } catch (error) {
      console.error('❌ Error saving AI insights:', error);
      throw error;
    }
  }

  // Mark violations as processed
  async markViolationsProcessed(violationIds) {
    try {
      const collection = this.db.collection(this.collectionName);
      await collection.updateMany(
        { id: { $in: violationIds } },
        { $set: { processed: true, processedAt: new Date() } }
      );
      console.log(`✅ Marked ${violationIds.length} violations as processed`);
    } catch (error) {
      console.error('❌ Error marking violations as processed:', error);
      throw error;
    }
  }

  // Complete processing pipeline
  async processData() {
    try {
      console.log('🚀 Starting traffic data processing...');
      
      // Step 1: Read traffic data from CSV
      const violations = await this.readTrafficData();
      
      // Step 2: Insert new records
      const newViolations = await this.insertTrafficRecords(violations);
      
      if (newViolations.length === 0) {
        console.log('ℹ️ No new data to process');
        return { processed: 0, riskZones: 0, insights: 0 };
      }
      
      // Step 3: ML Risk Detection
      const riskZones = await this.detectRiskZones(newViolations);
      
      // Step 4: Generate AI Insights
      const insights = await this.generateAIInsights(riskZones, newViolations);
      
      // Step 5: Save results
      await this.saveRiskZones(riskZones);
      await this.saveAIInsights(insights);
      await this.markViolationsProcessed(newViolations.map(v => v.id));
      
      console.log('✅ Processing completed successfully');
      return {
        processed: newViolations.length,
        riskZones: riskZones.length,
        insights: insights.length
      };
    } catch (error) {
      console.error('❌ Error in data processing pipeline:', error);
      throw error;
    }
  }

  // Generate unique ID
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Get processing statistics
  async getStats() {
    try {
      const violationsCollection = this.db.collection(this.collectionName);
      const riskCollection = this.db.collection(this.riskCollectionName);
      const insightsCollection = this.db.collection(this.insightsCollectionName);

      const [
        totalViolations,
        unprocessedViolations,
        totalRiskZones,
        criticalRiskZones,
        totalInsights
      ] = await Promise.all([
        violationsCollection.countDocuments(),
        violationsCollection.countDocuments({ processed: false }),
        riskCollection.countDocuments(),
        riskCollection.countDocuments({ riskLevel: 'critical' }),
        insightsCollection.countDocuments()
      ]);

      return {
        totalViolations,
        unprocessedViolations,
        totalRiskZones,
        criticalRiskZones,
        totalInsights,
        lastProcessed: await this.getLastProcessedTime()
      };
    } catch (error) {
      console.error('❌ Error getting stats:', error);
      throw error;
    }
  }

  async getLastProcessedTime() {
    try {
      const collection = this.db.collection(this.collectionName);
      const lastProcessed = await collection
        .find({ processed: true })
        .sort({ processedAt: -1 })
        .limit(1)
        .toArray();
      
      return lastProcessed.length > 0 ? lastProcessed[0].processedAt : null;
    } catch (error) {
      return null;
    }
  }
}

module.exports = TrafficDataProcessor;
