import mongoose from 'mongoose';

const AttendanceSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: String, required: true }, // Format YYYY-MM-DD to handle local day correctly
  checkIn: { type: Date },
  checkOut: { type: Date },
  status: { 
    type: String, 
    required: true,
    enum: ['Present', 'Absent', 'Late', 'Half Day', 'Leave'],
    default: 'Present'
  },
  notes: { type: String, default: '' }
}, { timestamps: true });

// Prevent double check-in on same day
AttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default mongoose.models.Attendance || mongoose.model('Attendance', AttendanceSchema);
