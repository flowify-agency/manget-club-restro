import mongoose from 'mongoose';

const StockMovementSchema = new mongoose.Schema({
  rawItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'RawItem', required: true },
  quantity: { type: Number, required: true },
  type: { 
    type: String, 
    required: true, 
    enum: ['in', 'out', 'waste', 'adjustment'] 
  },
  reason: { type: String, required: true },
  referenceId: { type: String }
}, { timestamps: true });

export default mongoose.models.StockMovement || mongoose.model('StockMovement', StockMovementSchema);
