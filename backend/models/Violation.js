const mongoose = require('mongoose');

const violationSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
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
  violationType: {
    type: String,
    required: true,
    enum: ['speeding', 'red_light', 'illegal_parking', 'wrong_way', 'other']
  },
  severity: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high']
  },
  vehicleInfo: {
    licensePlate: {
      type: String,
      required: true,
      uppercase: true
    },
    vehicleType: {
      type: String,
      required: true,
      enum: ['car', 'truck', 'motorcycle', 'bus']
    },
    color: {
      type: String,
      required: true
    },
    make: String,
    model: String
  },
  evidence: {
    imageUrl: String,
    videoUrl: String,
    description: {
      type: String,
      required: true
    }
  },
  fine: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'paid', 'disputed', 'resolved'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
violationSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });
violationSchema.index({ timestamp: -1 });
violationSchema.index({ violationType: 1 });
violationSchema.index({ status: 1 });
violationSchema.index({ 'vehicleInfo.licensePlate': 1 });

module.exports = mongoose.model('Violation', violationSchema);
