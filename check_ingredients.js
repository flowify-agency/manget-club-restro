const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://localhost:27017/magnet';

const RawItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  currentStock: { type: Number, default: 0 },
  unit: { type: String, required: true },
});

const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
});

const RawItem = mongoose.models.RawItem || mongoose.model('RawItem', RawItemSchema);
const MenuItem = mongoose.models.MenuItem || mongoose.model('MenuItem', MenuItemSchema);

async function check() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB.');

  const rawItems = await RawItem.find({});
  console.log('--- Current Raw Items (Total:', rawItems.length, ') ---');
  rawItems.forEach(r => {
    console.log(`- ${r.name} (${r.unit}) [${r.category}]`);
  });

  const menuItems = await MenuItem.find({});
  console.log('\n--- Current Menu Items (Total:', menuItems.length, ') ---');
  menuItems.forEach(m => {
    console.log(`- ${m.name} (${m.category})`);
  });

  await mongoose.connection.close();
}

check().catch(console.error);
