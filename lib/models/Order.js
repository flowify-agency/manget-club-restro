import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  menuItemId: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String },
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  tableId: { type: String, required: true },
  items: [OrderItemSchema],
  total: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['pay-now', 'pay-counter', 'pay-table', 'other'],
    required: true,
  },
  notes: { type: String, default: '' },
  customerPhone: { type: String },
  depositUsed: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'completed', 'cancelled'],
    default: 'pending',
  },
  orderNumber: { type: String },
}, { timestamps: true });

// Auto-generate short order number before saving (Modern async pattern)
OrderSchema.pre('save', async function () {
  if (!this.orderNumber) {
    const OrderModel = this.constructor;
    const count = await OrderModel.countDocuments({ tableId: this.tableId });
    const sequence = String(count + 1).padStart(3, '0');
    this.orderNumber = `T${this.tableId}-${sequence}`;
  }
});

if (mongoose.models.Order) {
  delete mongoose.models.Order;
}
export default mongoose.model('Order', OrderSchema);
