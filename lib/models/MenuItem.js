import mongoose from 'mongoose';

const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  category: { type: String, required: true }, 
  image: { type: String },
  isAvailable: { type: Boolean, default: true },
  isVeg: { type: Boolean, default: true },
  zones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Zone' }],
  ingredients: [{
    rawItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'RawItem' },
    quantity: { type: Number, required: true }
  }],
  analytics: {
    viewsCount: { type: Number, default: 0 },
    cartAddsCount: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
    revenueGenerated: { type: Number, default: 0 },
    coOccurrences: [{
      menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
      count: { type: Number, default: 0 }
    }]
  }
}, { timestamps: true });

if (mongoose.models.MenuItem) {
  delete mongoose.models.MenuItem;
}
export default mongoose.model('MenuItem', MenuItemSchema);
