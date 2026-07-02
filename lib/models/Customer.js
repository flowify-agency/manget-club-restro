import mongoose from 'mongoose';

const CustomerSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  creditBalance: {
    type: Number,
    default: 0,
    min: 0,
  }
}, {
  timestamps: true,
});

delete mongoose.models.Customer;
export default mongoose.model('Customer', CustomerSchema);
