const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://localhost:27017/magnet';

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

const RawItem = mongoose.models.RawItem || mongoose.model('RawItem', RawItemSchema);

const rawItemsToSeed = [
  // 1. Grains & Dry Goods
  { name: 'Nawazish Rice', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 96 },
  { name: 'Nawazish XXXL Biryani Rice', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 100 },
  { name: '7 Star Rice', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 45 },
  { name: 'Fresh Atta', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 33 },
  { name: 'Fresh Puja Atta', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 29.4 },
  { name: 'Fresh Maida', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 34 },
  { name: 'Fresh Puja Maida', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 29 },
  { name: 'Besan / Gram Flour', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 95 },
  { name: 'Corn Flour (Ararot)', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 38 },
  { name: 'Masoor Dal', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 77 },
  { name: 'Arhar Dal', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 116 },
  { name: 'Chana Dal', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 78 },
  { name: 'Kali Urad Dal', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 108 },
  { name: 'Soya Bean', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 90 },
  { name: 'Rajma', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 119 },
  { name: 'Sugar / Chinni', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 47 },
  { name: 'Finosta - Penne Rigate Pasta', category: 'Grains & Dry Goods', unit: 'kg', unitCost: 104 },
  { name: 'Maggi', category: 'Grains & Dry Goods', unit: 'packet', unitCost: 140 },
  { name: 'Lijjat Papad', category: 'Grains & Dry Goods', unit: 'packet', unitCost: 79 },
  { name: 'Vitara Papad', category: 'Grains & Dry Goods', unit: 'piece', unitCost: 53 },

  // 2. Dairy
  { name: 'Amul Pure Ghee', category: 'Dairy', unit: 'litre', unitCost: 595 },
  { name: 'Delicious Butter', category: 'Dairy', unit: 'kg', unitCost: 180 },
  { name: 'Amul - Fresh Cream', category: 'Dairy', unit: 'litre', unitCost: 215 },
  { name: 'Amul - Pizza Cheese, Diced Mozzarella', category: 'Dairy', unit: 'kg', unitCost: 499 },
  { name: 'Amul - Cheese Block', category: 'Dairy', unit: 'kg', unitCost: 515 },
  { name: 'Eggs', category: 'Dairy', unit: 'piece', unitCost: 6.33 },

  // 3. Beverages & Alcohol
  { name: 'Monin - Peach Syrup', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 693 },
  { name: 'Monin - Hazelnut Syrup', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 693 },
  { name: 'Monin - Caramel Syrup', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 693 },
  { name: 'Monin - Pomegranate Syrup', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 693 },
  { name: 'Monin - Watermelon Syrup', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 728 },
  { name: 'Monin - Green Apple Syrup', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 705 },
  { name: 'Monin - Lemon Tea Syrup', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 705 },
  { name: "Mala's - Greenmint", category: 'Beverages & Alcohol', unit: 'litre', unitCost: 339 },
  { name: "Mala's - Blue Curacao", category: 'Beverages & Alcohol', unit: 'litre', unitCost: 339 },
  { name: "Mala's - Mint Mojito", category: 'Beverages & Alcohol', unit: 'litre', unitCost: 339 },
  { name: "Mala's - Strawberry Syrup", category: 'Beverages & Alcohol', unit: 'litre', unitCost: 193 },
  { name: "Mala's - Lime Cordial", category: 'Beverages & Alcohol', unit: 'litre', unitCost: 192 },
  { name: "Mala's - Chocolate Sauce", category: 'Beverages & Alcohol', unit: 'litre', unitCost: 204 },
  { name: 'Golden Crown - Lemon / Lime Juice Concentrate', category: 'Beverages & Alcohol', unit: 'litre', unitCost: 184 },
  { name: 'Nestle - NESCAFE CLASSIC Coffee', category: 'Beverages & Alcohol', unit: 'kg', unitCost: 3572 },
  { name: 'Tata Tea Gold', category: 'Beverages & Alcohol', unit: 'kg', unitCost: 500 },
  { name: 'Tata Tea Agni', category: 'Beverages & Alcohol', unit: 'kg', unitCost: 195 },

  // 4. Spices & Oils
  { name: 'Scooter Mustard Oil (Sarso Tel)', category: 'Spices & Oils', unit: 'litre', unitCost: 150 },
  { name: 'Fortune Soyabean Oil (Refined)', category: 'Spices & Oils', unit: 'litre', unitCost: 195 },
  { name: 'Fortune - Refined Soyabean Oil (Tin)', category: 'Spices & Oils', unit: 'piece', unitCost: 2080 },
  { name: 'Nature Fresh Refined Soyabean Oil', category: 'Spices & Oils', unit: 'litre', unitCost: 127.5 },
  { name: 'MDH - Hing Powder', category: 'Spices & Oils', unit: 'kg', unitCost: 2500 },
  { name: 'MDH - Kitchen King Masala', category: 'Spices & Oils', unit: 'kg', unitCost: 780 },
  { name: 'MDH - Kashmiri Mirch', category: 'Spices & Oils', unit: 'kg', unitCost: 980 },
  { name: 'MDH - Kasoori Methi Dry', category: 'Spices & Oils', unit: 'kg', unitCost: 800 },
  { name: 'MDH - Garam Masala', category: 'Spices & Oils', unit: 'kg', unitCost: 900 },
  { name: 'MDH - Meat Masala', category: 'Spices & Oils', unit: 'kg', unitCost: 780 },
  { name: 'MDH - Chicken Masala', category: 'Spices & Oils', unit: 'kg', unitCost: 730 },
  { name: 'MDH - Biryani Masala', category: 'Spices & Oils', unit: 'kg', unitCost: 1440 },
  { name: 'MDH - Haldi Powder / Turmeric', category: 'Spices & Oils', unit: 'kg', unitCost: 358 },
  { name: 'MDH - Chunky Chaat Masala', category: 'Spices & Oils', unit: 'kg', unitCost: 730 },
  { name: 'Khada Jeera', category: 'Spices & Oils', unit: 'kg', unitCost: 300 },
  { name: 'Jeera Powder', category: 'Spices & Oils', unit: 'kg', unitCost: 340 },
  { name: 'Coriander / Dhaniya Powder', category: 'Spices & Oils', unit: 'kg', unitCost: 146 },
  { name: 'Lal Mirch Powder', category: 'Spices & Oils', unit: 'kg', unitCost: 240 },
  { name: 'Tata Salt', category: 'Spices & Oils', unit: 'kg', unitCost: 27 },
  { name: 'Golden Crown - MSG (Ajinomotto)', category: 'Spices & Oils', unit: 'kg', unitCost: 170 },
  { name: 'Golden Crown - Rose Water / Gulab Jal', category: 'Spices & Oils', unit: 'litre', unitCost: 82 },
  { name: 'Golden Crown - Kewra-E-Khaas', category: 'Spices & Oils', unit: 'litre', unitCost: 82 },
  { name: 'Veeba - CHILLI FLAKES', category: 'Spices & Oils', unit: 'kg', unitCost: 366 },
  { name: 'Veeba - Oregano Seasoning', category: 'Spices & Oils', unit: 'kg', unitCost: 472 },
  { name: 'Choti Elaichi', category: 'Spices & Oils', unit: 'kg', unitCost: 3350 },
  { name: 'Elichie Big', category: 'Spices & Oils', unit: 'kg', unitCost: 1720 },
  { name: 'Dalchini', category: 'Spices & Oils', unit: 'kg', unitCost: 450 },
  { name: 'Star Anise / Starfal', category: 'Spices & Oils', unit: 'kg', unitCost: 1380 },
  { name: 'Laung', category: 'Spices & Oils', unit: 'kg', unitCost: 860 },
  { name: 'Saunf / Fennel', category: 'Spices & Oils', unit: 'kg', unitCost: 128 },
  { name: 'Mishri', category: 'Spices & Oils', unit: 'kg', unitCost: 58 },
  { name: 'Tukda Kaju', category: 'Spices & Oils', unit: 'kg', unitCost: 720 },
  { name: 'Magaz', category: 'Spices & Oils', unit: 'kg', unitCost: 620 },
  { name: 'Dabur - Real Honey', category: 'Spices & Oils', unit: 'kg', unitCost: 357 },
  { name: 'Tops - White Vinegar', category: 'Spices & Oils', unit: 'litre', unitCost: 90 },
  { name: 'Veeba - Eggless Mayonnaise Professional', category: 'Spices & Oils', unit: 'kg', unitCost: 112 },
  { name: 'Veeba - Veg Mayonnaise Tandoori', category: 'Spices & Oils', unit: 'kg', unitCost: 213 },
  { name: 'Veeba - Chefs Choice Pasta & Pizza Sauce', category: 'Spices & Oils', unit: 'kg', unitCost: 132 },
  { name: 'Veeba - Pasta & Pizza Sauce Herby Tomato', category: 'Spices & Oils', unit: 'kg', unitCost: 175 },
  { name: 'Funtop - Green Chilli Sauce', category: 'Spices & Oils', unit: 'kg', unitCost: 51 },
  { name: 'Funtop - Continental Sauce (Tomato Sauce)', category: 'Spices & Oils', unit: 'kg', unitCost: 51 },

  // 5. Vegetables & Fruits
  { name: 'Mr. Freeze - Frozen Sweet Corn', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 89 },
  { name: 'Frozen Peas / Matar', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 89 },
  { name: 'Mr Freeze - Mix Veg', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 89 },
  { name: 'Coriander (Dhaniya)', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 110 },
  { name: 'Lemon / Nimbu', category: 'Vegetables & Fruits', unit: 'piece', unitCost: 5.0 },
  { name: 'Yellow Shimla', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 340 },
  { name: 'Green Shimla', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 60 },
  { name: 'Carrot / Gajar', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 34 },
  { name: 'Cucumber / Kheera', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 30 },
  { name: 'Cabbage / Bandha Gobi', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 30 },
  { name: 'Tomato', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 35 },
  { name: 'Ginger / Adrakh', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 100 },
  { name: 'Hara Mircha', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 60 },
  { name: 'Mint / Pudina', category: 'Vegetables & Fruits', unit: 'kg', unitCost: 400 },

  // 6. Other
  { name: 'McCain - Masala Fries', category: 'Other', unit: 'kg', unitCost: 213 },
  { name: 'Amul - French Fries', category: 'Other', unit: 'kg', unitCost: 130 },
  { name: 'Hyfun - French Fries', category: 'Other', unit: 'kg', unitCost: 115 },
  { name: 'Mr. Freeze - Veg Burger Tikki', category: 'Other', unit: 'kg', unitCost: 158 },
  { name: 'Wood Charcoal (Koyla)', category: 'Other', unit: 'kg', unitCost: 40 },
  { name: 'Aluminium Foil', category: 'Other', unit: 'piece', unitCost: 390 },
  { name: 'Cling Film Roll (Clean Wrap)', category: 'Other', unit: 'piece', unitCost: 390 },
  { name: 'Rubber', category: 'Other', unit: 'packet', unitCost: 41 },
  { name: 'Detergent Powder (Surf)', category: 'Other', unit: 'kg', unitCost: 45 },
  { name: 'Black Garbage Bag - XL', category: 'Other', unit: 'piece', unitCost: 4.6 },
  { name: 'Black Garbage Bag - Jumbo', category: 'Other', unit: 'piece', unitCost: 5.5 },
  { name: 'Paper Straws - 6mm', category: 'Other', unit: 'piece', unitCost: 0.26 },
  { name: 'Paper Straws - 8mm', category: 'Other', unit: 'piece', unitCost: 0.76 },
  { name: 'Round Container - 750ml', category: 'Other', unit: 'piece', unitCost: 6.5 },
  { name: 'Round Container - 500ml', category: 'Other', unit: 'piece', unitCost: 5.0 },
  { name: 'Round Container - 300ml', category: 'Other', unit: 'piece', unitCost: 3.9 },
  { name: 'Round Container - 100ml', category: 'Other', unit: 'piece', unitCost: 1.95 },
  { name: 'Paper Cup - 50ml', category: 'Other', unit: 'piece', unitCost: 0.3 },
  { name: 'Wooden Spoon - Small', category: 'Other', unit: 'piece', unitCost: 0.37 },
  { name: 'Compostable Carry Bags', category: 'Other', unit: 'packet', unitCost: 140 }
];

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB.');

  console.log('Clearing old RawItem entries for fresh reseed...');
  await RawItem.deleteMany({});
  console.log('Cleared.');

  let insertedCount = 0;

  for (const item of rawItemsToSeed) {
    try {
      await RawItem.create({
        name: item.name,
        category: item.category,
        unit: item.unit,
        unitCost: item.unitCost,
        currentStock: 0,
        minimumStock: 0
      });
      insertedCount++;
    } catch (err) {
      console.error(`Error inserting item ${item.name}:`, err.message);
    }
  }

  console.log(`Seeding complete. Inserted ${insertedCount} normalized, unique items.`);
  await mongoose.connection.close();
}

seed().catch(console.error);
