import mongoose from 'mongoose';

const TrafficLogSchema = new mongoose.Schema({
  page: { type: String, required: true }, // e.g. 'menu', 'reservations'
  source: { type: String, required: true }, // e.g. 'homepagectr'
  tableId: { type: String, default: null }, // if applicable
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

if (mongoose.models.TrafficLog) {
  delete mongoose.models.TrafficLog;
}

export default mongoose.model('TrafficLog', TrafficLogSchema);
