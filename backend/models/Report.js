const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reportType: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'custom'],
      required: true,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    details: {
      totalScans: { type: Number, default: 0 },
      safeScans: { type: Number, default: 0 },
      suspiciousScans: { type: Number, default: 0 },
      maliciousScans: { type: Number, default: 0 },
      urlScans: { type: Number, default: 0 },
      emailScans: { type: Number, default: 0 },
      topThreats: [String],
      scansByDay: mongoose.Schema.Types.Mixed,
    },
    dateRange: {
      from: Date,
      to: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
