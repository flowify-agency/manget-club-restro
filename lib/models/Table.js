import mongoose from 'mongoose';

const TableSchema = new mongoose.Schema({
  tableNumber: { type: String, required: true, unique: true },
  seatingCapacity: { type: Number, required: true },
  zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone', default: null },
  zoneName: { type: String, default: null },
}, { timestamps: true });

export default mongoose.models.Table || mongoose.model('Table', TableSchema);
