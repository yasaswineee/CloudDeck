const mongoose = require('mongoose');
const { INSTANCE_SIZES } = require('../config/pricing');

const INSTANCE_STATUSES = ['pending', 'running', 'stopped', 'terminated'];

const instanceSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Instance owner is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Instance name is required'],
      trim: true,
      minlength: [3, 'Instance name must be at least 3 characters'],
      maxlength: [40, 'Instance name must be at most 40 characters'],
    },
    size: {
      type: String,
      required: [true, 'Instance size is required'],
      enum: {
        values: INSTANCE_SIZES,
        message: 'Size must be small, medium, or large',
      },
    },
    pricePerHour: {
      type: Number,
      required: [true, 'pricePerHour is required'],
      min: [0, 'pricePerHour cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: INSTANCE_STATUSES,
        message: 'Invalid instance status',
      },
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Instance', instanceSchema);
