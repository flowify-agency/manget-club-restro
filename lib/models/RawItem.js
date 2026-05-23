import mongoose from 'mongoose';

const RawItemSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  currentStock: { type: Number, required: true, default: 0 },
  unit: { 
    type: String, 
    required: true, 
    enum: ['kg', 'gram', 'litre', 'ml', 'piece', 'bottle', 'packet'] 
  },
  minimumStock: { type: Number, required: true, default: 0 },
  unitCost: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.models.RawItem || mongoose.model('RawItem', RawItemSchema);
