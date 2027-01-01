const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    block: {
      type: String,
      required: [true, 'Block is required'],
      trim: true,
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Room type is required'],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    occupancy: {
      type: Number,
      default: 0,
      min: [0, 'Occupancy cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Available', 'Full'],
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ block: 1, roomNumber: 1 }, { unique: true });

roomSchema.pre('save', function (next) {
  this.status = this.occupancy >= this.capacity ? 'Full' : 'Available';
  next();
});

module.exports = mongoose.model('Room', roomSchema);
