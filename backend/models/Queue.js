const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  salon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Salon',
    required: true,
    unique: true,
  },
  customers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    name: String, // For guest/manual entry by barber
    status: {
      type: String,
      enum: ['waiting', 'serving', 'completed', 'cancelled'],
      default: 'waiting',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    estimatedWaitTime: {
      type: Number, // in minutes
      default: 0,
    }
  }],
  currentTurn: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

module.exports = mongoose.model('Queue', queueSchema);
