const mongoose = require('mongoose');

const riskSchema = new mongoose.Schema({
  location: {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    address: {
      type: String,
      required: true
    }
  },
  riskLevel: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'critical']
  },
  riskScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  factors: [{
    type: String,
    required: true
  }],
  timeWindow: {
    start: {
      type: Date,
      required: true
    },
    end: {
      type: Date,
      required: true
    }
  },
  recommendations: [{
    type: String,
    required: true
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
riskSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });
riskSchema.index({ riskLevel: 1 });
riskSchema.index({ riskScore: -1 });
riskSchema.index({ isActive: 1 });

module.exports = mongoose.model('Risk', riskSchema);
