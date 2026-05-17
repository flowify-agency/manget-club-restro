import mongoose from 'mongoose';

const EventBookingSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true,
  },
  date: {
    type: String, // Keep as 'YYYY-MM-DD' string for absolute timezone-independent date matching
    required: true,
  },
  bookingsCount: {
    type: Number,
    default: 0,
  }
}, {
  timestamps: true,
});

// Composite unique index
EventBookingSchema.index({ eventId: 1, date: 1 }, { unique: true });

delete mongoose.models.EventBooking;
export default mongoose.model('EventBooking', EventBookingSchema);
