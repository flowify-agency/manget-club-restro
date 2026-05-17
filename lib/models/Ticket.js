import mongoose from 'mongoose';

function generateTicketId() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const TicketSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    unique: true,
    default: generateTicketId,
    index: true,
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  bookingDate: {
    type: String,
    required: [true, 'Booking date is required'],
  },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  customerEmail: {
    type: String,
    trim: true,
    lowercase: true,
    default: '',
  },
  customerPhone: {
    type: String,
    trim: true,
    default: '',
  },
  numberOfPeople: {
    type: Number,
    required: true,
    min: 1,
    max: 20,
  },
  maleCount: {
    type: Number,
    default: 0,
  },
  femaleCount: {
    type: Number,
    default: 0,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  razorpayOrderId: {
    type: String,
    required: true,
  },
  razorpayPaymentId: {
    type: String,
    required: true,
  },
  razorpaySignature: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'used', 'cancelled', 'expired'],
    default: 'active',
  },
  checkedInAt: {
    type: Date,
    default: null,
  },
  checkedInBy: {
    type: String,
    default: null,
  },
}, {
  timestamps: true,
});

delete mongoose.models.Ticket;
export default mongoose.model('Ticket', TicketSchema);
