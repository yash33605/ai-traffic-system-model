const cron = require('node-cron');
const TrafficDataProcessor = require('./dataProcessor');

class TrafficScheduler {
  constructor() {
    this.processor = new TrafficDataProcessor();
    this.isRunning = false;
    this.lastRun = null;
    this.stats = {
      totalRuns: 0,
      successfulRuns: 0,
      failedRuns: 0,
      lastError: null
    };
  }

  async start() {
    try {
      console.log('🕐 Starting Traffic Data Scheduler...');
      
      // Connect to database
      await this.processor.connect();
      
      // Schedule job to run every 5 minutes
      cron.schedule('*/5 * * * *', async () => {
        if (this.isRunning) {
          console.log('⏳ Previous job still running, skipping...');
          return;
        }

        await this.runProcessingJob();
      });

      // Schedule daily summary at midnight
      cron.schedule('0 0 * * *', async () => {
        await this.generateDailySummary();
      });

      // Schedule hourly cleanup
      cron.schedule('0 * * * *', async () => {
        await this.performCleanup();
      });

      console.log('✅ Traffic Data Scheduler started successfully');
      console.log('📅 Jobs scheduled:');
      console.log('   - Every 5 minutes: Data processing');
      console.log('   - Daily at midnight: Summary report');
      console.log('   - Every hour: Cleanup tasks');
      
      // Run initial processing
      setTimeout(() => this.runProcessingJob(), 5000);
      
    } catch (error) {
      console.error('❌ Error starting scheduler:', error);
      throw error;
    }
  }

  async runProcessingJob() {
    const startTime = Date.now();
    this.isRunning = true;
    
    try {
      console.log(`🚀 Starting scheduled data processing (${new Date().toISOString()})`);
      
      // Run the complete processing pipeline
      const result = await this.processor.processData();
      
      const duration = Date.now() - startTime;
      this.lastRun = new Date();
      this.stats.totalRuns++;
      this.stats.successfulRuns++;
      
      console.log(`✅ Processing completed in ${duration}ms:`, result);
      console.log(`📊 Processed ${result.processed} violations`);
      console.log(`🔍 Detected ${result.riskZones} risk zones`);
      console.log(`🧠 Generated ${result.insights} AI insights`);
      
      // Send notifications for critical findings
      if (result.riskZones > 0) {
        await this.sendCriticalAlerts(result);
      }
      
    } catch (error) {
      this.stats.totalRuns++;
      this.stats.failedRuns++;
      this.stats.lastError = error.message;
      
      console.error('❌ Scheduled processing failed:', error);
      await this.sendErrorNotification(error);
      
    } finally {
      this.isRunning = false;
    }
  }

  async generateDailySummary() {
    try {
      console.log('📊 Generating daily summary...');
      
      const stats = await this.processor.getStats();
      const summary = {
        date: new Date().toISOString().split('T')[0],
        stats,
        schedulerStats: this.stats,
        generatedAt: new Date()
      };
      
      // Save summary to database
      const db = this.processor.db;
      await db.collection('daily_summaries').insertOne(summary);
      
      console.log('✅ Daily summary generated:', summary);
      
      // Send daily report
      await this.sendDailyReport(summary);
      
    } catch (error) {
      console.error('❌ Error generating daily summary:', error);
    }
  }

  async performCleanup() {
    try {
      console.log('🧹 Performing cleanup tasks...');
      
      const db = this.processor.db;
      
      // Clean up old insights (keep last 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const deletedInsights = await db.collection('ai_insights')
        .deleteMany({ createdAt: { $lt: sevenDaysAgo } });
      
      // Clean up old processed violations (keep last 30 days)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const deletedViolations = await db.collection('traffic_violations')
        .deleteMany({ 
          processed: true, 
          processedAt: { $lt: thirtyDaysAgo } 
        });
      
      console.log(`✅ Cleanup completed: ${deletedInsights.deletedCount} insights, ${deletedViolations.deletedCount} violations removed`);
      
    } catch (error) {
      console.error('❌ Error during cleanup:', error);
    }
  }

  async sendCriticalAlerts(results) {
    try {
      // Get critical risk zones
      const db = this.processor.db;
      const criticalZones = await db.collection('risk_zones')
        .find({ riskLevel: 'critical' })
        .limit(5)
        .toArray();
      
      if (criticalZones.length > 0) {
        const alert = {
          type: 'critical_alert',
          message: `${criticalZones.length} critical risk zones detected`,
          zones: criticalZones.map(z => ({
            location: z.location.address,
            riskScore: z.riskScore,
            violations: z.violationCount
          })),
          timestamp: new Date(),
          processingResults: results
        };
        
        // Save alert
        await db.collection('alerts').insertOne(alert);
        
        console.log(`🚨 Critical alert sent: ${criticalZones.length} critical zones`);
      }
      
    } catch (error) {
      console.error('❌ Error sending critical alerts:', error);
    }
  }

  async sendErrorNotification(error) {
    try {
      const db = this.processor.db;
      const errorNotification = {
        type: 'processing_error',
        error: {
          message: error.message,
          stack: error.stack,
          timestamp: new Date()
        },
        schedulerStats: this.stats
      };
      
      await db.collection('error_notifications').insertOne(errorNotification);
      console.log('📧 Error notification saved');
      
    } catch (notificationError) {
      console.error('❌ Error sending error notification:', notificationError);
    }
  }

  async sendDailyReport(summary) {
    try {
      const db = this.processor.db;
      const report = {
        type: 'daily_report',
        summary,
        recipients: ['admin@traffic.gov'],
        sentAt: new Date()
      };
      
      await db.collection('reports').insertOne(report);
      console.log('📧 Daily report sent');
      
    } catch (error) {
      console.error('❌ Error sending daily report:', error);
    }
  }

  // Manual trigger for testing
  async triggerManualRun() {
    if (this.isRunning) {
      throw new Error('Processing job is already running');
    }
    
    console.log('🔄 Manual processing triggered');
    return await this.runProcessingJob();
  }

  // Get scheduler status
  getStatus() {
    return {
      isRunning: this.isRunning,
      lastRun: this.lastRun,
      stats: this.stats,
      nextRun: this.getNextRunTime()
    };
  }

  getNextRunTime() {
    const now = new Date();
    const nextRun = new Date(now);
    nextRun.setMinutes(Math.ceil(now.getMinutes() / 5) * 5);
    nextRun.setSeconds(0);
    nextRun.setMilliseconds(0);
    
    if (nextRun <= now) {
      nextRun.setMinutes(nextRun.getMinutes() + 5);
    }
    
    return nextRun;
  }

  // Graceful shutdown
  async stop() {
    console.log('🛑 Stopping Traffic Data Scheduler...');
    
    // Wait for current job to finish
    while (this.isRunning) {
      console.log('⏳ Waiting for current job to finish...');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    await this.processor.disconnect();
    console.log('✅ Traffic Data Scheduler stopped');
  }
}

module.exports = TrafficScheduler;
