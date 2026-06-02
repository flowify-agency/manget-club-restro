import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/lib/models/Ticket';
import Event from '@/lib/models/Event';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

// POST verify ticket (staff)
export async function POST(request) {
  try {
    await dbConnect();
    const { ticketId, action } = await request.json();

    if (!ticketId) {
      return NextResponse.json({ success: false, error: 'Ticket ID is required' }, { status: 400 });
    }

    // Support lookup by either 24-character MongoDB ObjectId or 6-digit short ticketId
    let query = {};
    if (ticketId && ticketId.length === 24 && /^[0-9a-fA-F]{24}$/.test(ticketId)) {
      query = { _id: ticketId };
    } else {
      query = { ticketId: ticketId };
    }

    const ticket = await Ticket.findOne(query).populate('eventId');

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

      // Auto WhatsApp Ticket Checked In / E-Bill Broadcast Hook
      try {
        if (ticket.customerPhone) {
          const ebillUrl = `Magnetclubandrestro.com/Tickets/${ticket._id}/bill`;
          const messageText = `Thank you for attending our event in Magnet Club & Restro:\n*${ticket.eventId?.name}*\n\nDate: ${ticket.bookingDate}\nTime: ${ticket.eventId?.time}\nTotal People: ${ticket.numberOfPeople}\n\nHere is your checked-in E-Bill / E-Ticket:\n${ebillUrl}`;
          
          // Background non-blocking execution
          sendWhatsAppMessage(ticket.customerPhone, messageText).catch(waErr => {
            console.error("WhatsApp Ticket Checked In send failed:", waErr);
          });
        }
      } catch (waErr) {
        console.error("WhatsApp Ticket Checked In hook error:", waErr);
      }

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
