const mongoose = require('mongoose');

// Define connection URI (falls back to local dev database)
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/magnet';

// Define Schemas inline to avoid importing ESM files in CommonJS script
const ZoneSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
}, { timestamps: true });

const TableSchema = new mongoose.Schema({
  tableNumber: { type: String, required: true, unique: true },
  seatingCapacity: { type: Number, required: true },
  zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone', default: null },
  zoneName: { type: String, default: null },
}, { timestamps: true });

const Zone = mongoose.models.Zone || mongoose.model('Zone', ZoneSchema);
const Table = mongoose.models.Table || mongoose.model('Table', TableSchema);

async function seed() {
  console.log('Connecting to MongoDB at:', MONGO_URI);
  await mongoose.connect(MONGO_URI);
  console.log('Connected successfully!');

  // Clear existing zones and tables for a clean seed
  console.log('Clearing existing tables...');
  await Table.deleteMany({});
  console.log('Clearing existing zones...');
  await Zone.deleteMany({});

  // Create a default zone
  console.log('Creating Main Dining Room zone...');
  const mainDiningZone = await Zone.create({ name: 'Main Dining Room' });
  console.log('Zone created:', mainDiningZone.name, `(${mainDiningZone._id})`);

  // Generate 10 tables with 4 settings (seating capacity of 4)
  console.log('Generating 10 tables with seating capacity of 4...');
  const tablesToInsert = [];
  for (let i = 1; i <= 10; i++) {
    const tableNumStr = i < 10 ? `0${i}` : `${i}`;
    tablesToInsert.push({
      tableNumber: `Table ${tableNumStr}`,
      seatingCapacity: 4, // 4 settings (seats)
      zoneId: mainDiningZone._id,
      zoneName: mainDiningZone.name
    });
  }

  const insertedTables = await Table.insertMany(tablesToInsert);
  console.log(`Successfully seeded ${insertedTables.length} tables:`);
  insertedTables.forEach(t => {
    console.log(` - ${t.tableNumber}: Seating Capacity = ${t.seatingCapacity}, Zone = ${t.zoneName}`);
  });

  await mongoose.connection.close();
  console.log('Database connection closed. Seed complete!');
}

seed().catch(err => {
  console.error('Error seeding tables:', err);
  process.exit(1);
});
