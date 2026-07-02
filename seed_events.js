const mongoose = require('mongoose');

// Define connection URI (falls back to local dev database)
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/magnet';

const EventSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  date: { type: Date, required: false },
  time: { type: String, default: '6:00 PM - 11:00 PM' },
  pricePerPerson: { type: Number, required: true, min: 0 },
  maxCapacity: { type: Number, required: true, default: 100 },
  currentBookings: { type: Number, default: 0 },
  isRecurring: { type: Boolean, default: false },
  recurringDays: { type: [Number], default: [] },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  coverImage: { type: String, default: '' },
  images: { type: [String], default: [] },
  isActive: { type: Boolean, default: true },
  venue: { type: String, default: 'Magnet Club & Restro, G.V Mall, Boring Road, Patna' },
}, { timestamps: true });

const Event = mongoose.models.Event || mongoose.model('Event', EventSchema);

async function seed() {
  console.log('Connecting to MongoDB at:', MONGO_URI);
  await mongoose.connect(MONGO_URI);
  console.log('Connected successfully!');

  // Clear existing events for a clean seed
  console.log('Clearing existing events...');
  await Event.deleteMany({});
  console.log('Cleared.');

  const eventsToSeed = [
    {
      name: "Saturday Night Fever",
      description: "Patna's premier weekend party! Groove to the biggest Bollywood remixes, commercial hits, and high-energy EDM tracks spun by top guest DJs. Dynamic lighting, signature cocktails, and premium dining await.",
      isRecurring: true,
      recurringDays: [6], // Saturday (0=Sun, 1=Mon, ..., 6=Sat)
      time: "7:00 PM - 11:30 PM",
      pricePerPerson: 1500,
      maxCapacity: 120,
      coverImage: "/imgs/events/saturday_night_fever.png",
      images: ["/imgs/events/saturday_night_fever.png"],
      isActive: true,
      venue: "Magnet Club & Restro, G.V Mall, Boring Road, Patna"
    },
    {
      name: "Wednesday Glow Ladies Night",
      description: "Midweek party vibes! Ladies enjoy complimentary drinks/cover till 10 PM. Groove to premium Hip-Hop, Pop, and commercial beats under neon glow settings. Gather your squad for Patna's best ladies night!",
      isRecurring: true,
      recurringDays: [3], // Wednesday
      time: "7:00 PM - 11:00 PM",
      pricePerPerson: 1000,
      maxCapacity: 100,
      coverImage: "/imgs/events/ladies_night.png",
      images: ["/imgs/events/ladies_night.png"],
      isActive: true,
      venue: "Magnet Club & Restro, G.V Mall, Boring Road, Patna"
    },
    {
      name: "Sunday Sunset Sufi & Fusion",
      description: "A soulful wind-down to your weekend. Experience live Sufi singers and acoustic fusion performances in an elegant, candlelit setting. Perfect blend of premium fine dining and melodic rhythms.",
      isRecurring: true,
      recurringDays: [0], // Sunday
      time: "6:30 PM - 11:00 PM",
      pricePerPerson: 1200,
      maxCapacity: 80,
      coverImage: "/imgs/events/sufi_night.png",
      images: ["/imgs/events/sufi_night.png"],
      isActive: true,
      venue: "Magnet Club & Restro, G.V Mall, Boring Road, Patna"
    }
  ];

  console.log('Inserting events...');
  const seededEvents = await Event.insertMany(eventsToSeed);
  console.log(`Successfully seeded ${seededEvents.length} events:`);
  seededEvents.forEach(evt => {
    console.log(` - ${evt.name} (Recurring days: ${evt.recurringDays.join(',')})`);
  });

  await mongoose.connection.close();
  console.log('Database connection closed. Seeding complete!');
}

seed().catch(err => {
  console.error('Error seeding events:', err);
  process.exit(1);
});
