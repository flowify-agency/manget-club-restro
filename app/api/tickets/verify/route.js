import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/lib/models/Ticket';

// POST verify ticket (staff)
export async function POST(request) {
  try {
    await dbConnect();
    const { ticketId, action } = await request.json();

    if (!ticketId) {
      return NextResponse.json({ success: false, error: 'Ticket ID is required' }, { status: 400 });
    }

    const ticket = await Ticket.findOne({ ticketId }).populate('eventId');

    if (!ticket) {
      return NextResponse.json({
        success: false,
        error: 'Ticket not found',
        status: 'invalid',
      }, { status: 404 });
    }

    // If staff wants to check in the ticket
    if (action === 'checkin') {
      if (ticket.status === 'used') {
        return NextResponse.json({
          success: false,
          error: 'Ticket already used',
          status: 'used',
          ticket: {
            ticketId: ticket.ticketId,
            customerName: ticket.customerName,
            numberOfPeople: ticket.numberOfPeople,
            maleCount: ticket.maleCount,
            femaleCount: ticket.femaleCount,
            eventName: ticket.eventId?.name,
            eventDate: ticket.bookingDate || ticket.eventId?.date,
            checkedInAt: ticket.checkedInAt,
            status: ticket.status,
          },
        }, { status: 400 });
      }

      if (ticket.status === 'cancelled' || ticket.status === 'expired') {
        return NextResponse.json({
          success: false,
          error: `Ticket is ${ticket.status}`,
          status: ticket.status,
          ticket: {
            ticketId: ticket.ticketId,
            customerName: ticket.customerName,
            status: ticket.status,
          },
        }, { status: 400 });
      }

      // Mark as used
      ticket.status = 'used';
      ticket.checkedInAt = new Date();
      ticket.checkedInBy = 'staff';
      await ticket.save();

      return NextResponse.json({
        success: true,
        status: 'checked_in',
        message: 'Ticket verified and checked in successfully!',
        ticket: {
          ticketId: ticket.ticketId,
          customerName: ticket.customerName,
          customerEmail: ticket.customerEmail,
          customerPhone: ticket.customerPhone,
          numberOfPeople: ticket.numberOfPeople,
          maleCount: ticket.maleCount,
          femaleCount: ticket.femaleCount,
          totalAmount: ticket.totalAmount,
          eventName: ticket.eventId?.name,
          eventDate: ticket.bookingDate || ticket.eventId?.date,
          eventTime: ticket.eventId?.time,
          checkedInAt: ticket.checkedInAt,
          status: ticket.status,
        },
      });
    }

    // Just verification (no check-in)
    return NextResponse.json({
      success: true,
      status: ticket.status,
      ticket: {
        ticketId: ticket.ticketId,
        customerName: ticket.customerName,
        customerEmail: ticket.customerEmail,
        customerPhone: ticket.customerPhone,
        numberOfPeople: ticket.numberOfPeople,
        maleCount: ticket.maleCount,
        femaleCount: ticket.femaleCount,
        totalAmount: ticket.totalAmount,
        eventName: ticket.eventId?.name,
        eventDate: ticket.bookingDate || ticket.eventId?.date,
        eventTime: ticket.eventId?.time,
        checkedInAt: ticket.checkedInAt,
        status: ticket.status,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
