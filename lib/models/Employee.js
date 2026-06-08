import mongoose from 'mongoose';

const EmployeeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  role: { 
    type: String, 
    required: true,
    enum: ['Manager', 'Chef', 'Waiter', 'Bartender', 'Security', 'Cleaner', 'Valet', 'Other']
  },
  salary: { type: Number, required: true },
  passcode: { type: String, required: true, unique: true },
  status: { type: String, required: true, enum: ['active', 'inactive'], default: 'active' },
  joinedDate: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema);
