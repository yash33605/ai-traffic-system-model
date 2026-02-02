const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['pattern', 'prediction', 'recommendation']
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1
  },
  actionable: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    enum: ['traffic_flow', 'violation_patterns', 'risk_assessment', 'infrastructure'],
    default: 'violation_patterns'
  },
  tags: [String],
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
  }
}, {
  timestamps: true
});

// Indexes
insightSchema.index({ type: 1 });
insightSchema.index({ confidence: -1 });
insightSchema.index({ actionable: 1 });
insightSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Insight', insightSchema);
