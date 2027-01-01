const mongoose = require('mongoose');

const PRIORITY_SCORES = {
  Low: 1,
  Medium: 2,
  High: 3,
  Urgent: 4,
};

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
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
    category: {
      type: String,
      enum: ['Electrical', 'Plumbing', 'Furniture', 'Cleaning', 'Internet'],
      required: [true, 'Category is required'],
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    priorityScore: {
      type: Number,
      default: 2,
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
      default: 'Open',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ reportedBy: 1, createdAt: -1 });
complaintSchema.index({ block: 1, category: 1, status: 1 });
complaintSchema.index({ priorityScore: -1, createdAt: -1 });

complaintSchema.pre('save', function (next) {
  this.priorityScore = PRIORITY_SCORES[this.priority] || 2;
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);
