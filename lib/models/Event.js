import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Event name is required'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  time: {
    type: String,
    required: [true, 'Event time is required'],
    default: '6:00 PM - 11:00 PM',
  },
  pricePerPerson: {
    type: Number,
    required: [true, 'Price per person is required'],
    min: 0,
  },
  maxCapacity: {
    type: Number,
    required: true,
    default: 100,
  },
  currentBookings: {
    type: Number,
    default: 0,
  },
  coverImage: {
    type: String,
    default: '',
  },
  images: {
    type: [String],
    default: [],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  venue: {
    type: String,
    default: 'Magnet Club & Restro, G.V Mall, Boring Road, Patna',
  },
}, {
  timestamps: true,
});

// Virtual for available spots
EventSchema.virtual('availableSpots').get(function () {
  return this.maxCapacity - this.currentBookings;
});

// Ensure virtuals are included in JSON
EventSchema.set('toJSON', { virtuals: true });
EventSchema.set('toObject', { virtuals: true });

export default mongoose.models.Event || mongoose.model('Event', EventSchema);
