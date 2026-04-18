const mongoose = require('mongoose');

const salonSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  address: {
    type: String,
    required: true,
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  services: [{
    name: String,
    price: Number,
    duration: Number, // in minutes
  }],
  status: {
    type: String,
    enum: ['Open', 'Closed', 'Busy', 'Moderate'],
    default: 'Open',
  },
  rating: {
    type: Number,
    default: 0,
  },
  numReviews: {
    type: Number,
    default: 0,
  },
  avgServiceTime: {
    type: Number,
    default: 20,
  },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    rating: Number,
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }],
  images: [String],
}, { timestamps: true });

salonSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Salon', salonSchema);
