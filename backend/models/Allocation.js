const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema(
  {
    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resident',
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    allocatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Vacated'],
      default: 'Active',
    },
    allocatedAt: {
      type: Date,
      default: Date.now,
    },
    vacatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

allocationSchema.index(
  { resident: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: 'Active' } }
);

module.exports = mongoose.model('Allocation', allocationSchema);
