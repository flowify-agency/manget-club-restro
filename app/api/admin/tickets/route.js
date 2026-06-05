import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/lib/models/Ticket';
import Event from '@/lib/models/Event';
import EventBooking from '@/lib/models/EventBooking';

// GET tickets list with filter supports
export async function GET(request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const eventId = searchParams.get('eventId') || 'all';

    let query = {};

    // Search query matches customer name, phone, or ticket ID
    if (search) {
      query.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { customerPhone: { $regex: search, $options: 'i' } },
        { ticketId: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status !== 'all') {
      query.status = status;
    }

    // Event filter
    if (eventId !== 'all') {
      query.eventId = eventId;
    }

    // Fetch matching tickets
    const tickets = await Ticket.find(query)
      .populate('eventId')
      .sort({ createdAt: -1 });

    // Fetch all events for the filter dropdown
    const events = await Event.find().sort({ date: -1, name: 1 });

    return NextResponse.json({ success: true, tickets, events });
  } catch (error) {
    console.error('GET admin tickets API error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT update ticket status (e.g. cancel tickets and free up capacity)
export async function PUT(request) {
  try {
    await dbConnect();
    const { id, status } = await request.json();

    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'Ticket ID and Status are required' }, { status: 400 });
    }

    // Find the ticket and populate event
    const ticket = await Ticket.findById(id).populate('eventId');
    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    const previousStatus = ticket.status;

    // Only process cancellation capacity adjustments if the ticket is transitioning to cancelled
    if (status === 'cancelled' && previousStatus !== 'cancelled') {
      const event = ticket.eventId;
      if (event) {
        if (event.isRecurring) {
          // Decrement in EventBooking collection for recurring occurrences
          await EventBooking.findOneAndUpdate(
            { eventId: event._id, date: ticket.bookingDate },
            { $inc: { bookingsCount: -ticket.numberOfPeople } }
          );
        } else {
          // Decrement in Event collection for single events
          await Event.findByIdAndUpdate(event._id, {
            $inc: { currentBookings: -ticket.numberOfPeople }
          });
        }
      }
    } 
    // If transitioning back to active from cancelled (e.g. accidental cancellation reversal)
    else if (previousStatus === 'cancelled' && status === 'active') {
      const event = ticket.eventId;
      if (event) {
        if (event.isRecurring) {
          await EventBooking.findOneAndUpdate(
            { eventId: event._id, date: ticket.bookingDate },
            { $inc: { bookingsCount: ticket.numberOfPeople } }
          );
        } else {
          await Event.findByIdAndUpdate(event._id, {
            $inc: { currentBookings: ticket.numberOfPeople }
          });
        }
      }
    }

    // Update ticket status
    ticket.status = status;
    await ticket.save();

    return NextResponse.json({ success: true, ticket });
  } catch (error) {
    console.error('PUT admin tickets API error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
