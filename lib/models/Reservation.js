import mongoose from 'mongoose';

const ReservationSchema = new mongoose.Schema({
  bookingType: { 
    type: String, 
    enum: ['table', 'private_space'], 
    required: true 
  },
  // Customer details
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  
  // Booking details
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true }, // e.g. "12:00 PM", "7:00 PM"
  guestsCount: { type: Number, required: true },
  
  // Table specific info (optional)
  zoneName: { type: String, default: null }, // e.g. 'Smoking', 'Dining', 'VIP Lounge'
  tableNumber: { type: String, default: null },
  
  // Private space specific info (optional)
  eventType: { type: String, default: null }, // e.g. 'Birthday', 'Corporate', 'Anniversary', 'Other'
  specialRequests: { type: String, default: '' },
  
  // Operational details
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'cancelled', 'completed'], 
    default: 'confirmed' 
  },
  referredBy: { type: String, default: null }
}, { timestamps: true });

export default mongoose.models.Reservation || mongoose.model('Reservation', ReservationSchema);
