import mongoose from 'mongoose';

const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  category: { type: String, required: true }, 
  image: { type: String },
  isAvailable: { type: Boolean, default: true },
  isVeg: { type: Boolean, default: true },
  zones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Zone' }]
}, { timestamps: true });

export default mongoose.models.MenuItem || mongoose.model('MenuItem', MenuItemSchema);
