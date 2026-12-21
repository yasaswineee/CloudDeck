const mongoose = require('mongoose');

const usageRecordSchema = new mongoose.Schema(
  {
    instance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Instance',
      required: [true, 'Instance reference is required'],
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required'],
      index: true,
    },
    startedAt: {
      type: Date,
      required: [true, 'startedAt is required'],
    },
    stoppedAt: {
      type: Date,
      default: null,
    },
    pricePerHour: {
      type: Number,
      required: [true, 'pricePerHour is required'],
      min: [0, 'pricePerHour cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('UsageRecord', usageRecordSchema);
