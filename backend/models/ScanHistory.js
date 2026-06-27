const mongoose = require('mongoose');

const scanHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scanType: {
      type: String,
      enum: ['url', 'email'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    result: {
      type: String,
      enum: ['safe', 'suspicious', 'malicious', 'unknown'],
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    details: {
      threats: [String],
      warnings: [String],
      recommendations: [String],
      apiResults: {
        googleSafeBrowsing: mongoose.Schema.Types.Mixed,
        virusTotal: mongoose.Schema.Types.Mixed,
      },
    },
  },
  { timestamps: true }
);

// Index for faster queries
scanHistorySchema.index({ userId: 1, createdAt: -1 });
scanHistorySchema.index({ result: 1 });

module.exports = mongoose.model('ScanHistory', scanHistorySchema);
