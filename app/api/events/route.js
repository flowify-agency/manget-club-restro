import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Event from '@/lib/models/Event';
import EventBooking from '@/lib/models/EventBooking';

// GET events (supports raw templates for Admin, projected instances for Customers)
export async function GET(request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const project = searchParams.get('project') === 'true';
    
    if (!project) {
      // Admin View: Return the raw event templates directly (no date projections)
      const events = await Event.find().sort({ createdAt: -1 });
      return NextResponse.json({ success: true, events });
    }
    
    // Customer view: project active recurring events dynamically
    const rawEvents = await Event.find({ isActive: true });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const eventsList = [];

    for (const event of rawEvents) {
      if (!event.isRecurring) {
        // Standard single event
        if (event.date && new Date(event.date) >= today) {
          eventsList.push(event);
        }
      } else {
        // Projected recurring event
        const start = new Date(event.startDate || today);
        if (start < today) {
          start.setTime(today.getTime());
        }
        
        const horizonDays = 30; // 30-day projection horizon (4 weeks)
        const maxHorizon = new Date(today.getTime() + horizonDays * 24 * 60 * 60 * 1000);
        const end = event.endDate ? new Date(event.endDate) : maxHorizon;
        const limit = end < maxHorizon ? end : maxHorizon;

        // Optimized DB query: fetch bookings for this event in one go
        const bookings = await EventBooking.find({
          eventId: event._id,
          date: { $gte: start.toISOString().split('T')[0], $lte: limit.toISOString().split('T')[0] }
        });
        
        const bookingMap = {};
        bookings.forEach(b => {
          bookingMap[b.date] = b.bookingsCount;
        });

        const current = new Date(start);
        while (current <= limit) {
          const dayOfWeek = current.getDay(); // 0-6 (Sun-Sat)
          if (event.recurringDays.includes(dayOfWeek)) {
            const dateStr = current.toISOString().split('T')[0];
            const bookingsCount = bookingMap[dateStr] || 0;

            const occurrence = event.toObject();
            // Virtual composite ID encoding base eventId and exact dateStr
            occurrence._id = `${event._id}_${dateStr}`;
            occurrence.date = new Date(current);
            occurrence.currentBookings = bookingsCount;
            occurrence.isRecurringOccurrence = true;
            occurrence.parentEventId = event._id;

            eventsList.push(occurrence);
          }
          current.setDate(current.getDate() + 1);
        }
      }
    }

    // Sort projected list chronologically by date
    eventsList.sort((a, b) => new Date(a.date) - new Date(b.date));

    return NextResponse.json({ success: true, events: eventsList });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST create new event (admin)
export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    
    // Ensure clean date values
    if (body.isRecurring) {
      delete body.date;
    }
    
    const event = await Event.create(body);
    return NextResponse.json({ success: true, event }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
