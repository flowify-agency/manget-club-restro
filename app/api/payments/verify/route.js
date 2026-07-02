import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/lib/models/Ticket';
import Event from '@/lib/models/Event';
import EventBooking from '@/lib/models/EventBooking';
import Customer from '@/lib/models/Customer';
import { sendWhatsAppMessage } from '../../../../lib/whatsapp';

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      eventId,
      customerName,
      customerEmail,
      customerPhone,
      numberOfPeople,
      maleCount,
      femaleCount,
      totalAmount,
    } = body;

    // Verify Razorpay signature (Skip if total is 0 and only females/free entry)
    const isFreeEntry = Number(totalAmount) === 0 && Number(maleCount) === 0;

    if (!isFreeEntry) {
      if (!razorpay_signature || !razorpay_order_id || !razorpay_payment_id) {
        return NextResponse.json(
          { success: false, error: 'Missing payment details' },
          { status: 400 }
        );
      }

      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        return NextResponse.json(
          { success: false, error: 'Payment verification failed — invalid signature' },
          { status: 400 }
        );
      }
    }

    // Parse potential compound eventId (e.g. [eventId]_[dateStr]) for recurring events
    let actualEventId = eventId;
    let bookingDateStr = null;

    if (eventId.includes('_')) {
      const parts = eventId.split('_');
      actualEventId = parts[0];
      bookingDateStr = parts[1]; // YYYY-MM-DD format
    }

    // Check event exists
    const event = await Event.findById(actualEventId);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    // Handle date validation and capacity tracking
    if (event.isRecurring) {
      if (!bookingDateStr) {
        return NextResponse.json(
          { success: false, error: 'Booking date is required for recurring events' },
          { status: 400 }
        );
      }

      // Check current bookings count for this specific date
      const bookingState = await EventBooking.findOne({ eventId: actualEventId, date: bookingDateStr });
      const currentBookings = bookingState ? bookingState.bookingsCount : 0;

      if (currentBookings + numberOfPeople > event.maxCapacity) {
        return NextResponse.json({ success: false, error: 'Not enough spots available' }, { status: 400 });
      }

      // Create ticket linked to event and date
      const ticket = await Ticket.create({
        eventId: actualEventId,
        bookingDate: bookingDateStr,
        customerName,
        customerEmail,
        customerPhone,
        numberOfPeople,
        maleCount,
        femaleCount,
        totalAmount,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      });

      // Update/Upsert the event booking count for this date
      await EventBooking.findOneAndUpdate(
        { eventId: actualEventId, date: bookingDateStr },
        { $inc: { bookingsCount: numberOfPeople } },
        { upsert: true, new: true }
      );

      // Upsert customer credits (₹300 per male)
      if (ticket.customerPhone) {
        const addedCredit = (Number(ticket.maleCount) || 0) * 300;
        if (addedCredit > 0) {
          const cleanPhone = ticket.customerPhone.replace('+91', '').trim();
          await Customer.findOneAndUpdate(
            { phone: cleanPhone },
            { $inc: { creditBalance: addedCredit } },
            { upsert: true, new: true }
          );
        }
      }



      // Auto WhatsApp Ticket Broadcast
      try {
        if (ticket.customerPhone) {
          const ticketUrl = `Magnetclubandrestro.com/Tickets/${ticket._id}`;
          const messageText = `Thank you for booking tickets with Magnet Club & Restro for our event:\n*${event.name}*\n\nDate: ${ticket.bookingDate}\nTime: ${event.time}\nTotal People: ${ticket.numberOfPeople}\n\nShow this E-Ticket QR Code at the entrance to check in:\n${ticketUrl}`;
          
          sendWhatsAppMessage(ticket.customerPhone, messageText).catch(waErr => {
            console.error("WhatsApp Ticket Confirmation send failed (recurring event):", waErr);
          });
        }
      } catch (waErr) {
        console.error("WhatsApp Ticket Confirmation hook crash prevented:", waErr);
      }

      return NextResponse.json({
        success: true,
        ticket: {
          ticketId: ticket.ticketId,
          _id: ticket._id,
        },
      });
    } else {
      // Non-recurring single event
      const dateStr = event.date ? new Date(event.date).toISOString().split('T')[0] : bookingDateStr || new Date().toISOString().split('T')[0];

      if (event.currentBookings + numberOfPeople > event.maxCapacity) {
        return NextResponse.json({ success: false, error: 'Not enough spots available' }, { status: 400 });
      }

      // Create ticket linked to event and date
      const ticket = await Ticket.create({
        eventId: actualEventId,
        bookingDate: dateStr,
        customerName,
        customerEmail,
        customerPhone,
        numberOfPeople,
        maleCount,
        femaleCount,
        totalAmount,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      });

      // Update event bookings count
      await Event.findByIdAndUpdate(actualEventId, {
        $inc: { currentBookings: numberOfPeople },
      });

      // Upsert customer credits (₹300 per male)
      if (ticket.customerPhone) {
        const addedCredit = (Number(ticket.maleCount) || 0) * 300;
        if (addedCredit > 0) {
          const cleanPhone = ticket.customerPhone.replace('+91', '').trim();
          await Customer.findOneAndUpdate(
            { phone: cleanPhone },
            { $inc: { creditBalance: addedCredit } },
            { upsert: true, new: true }
          );
        }
      }



      // Auto WhatsApp Ticket Broadcast
      try {
        if (ticket.customerPhone) {
          const ticketUrl = `Magnetclubandrestro.com/Tickets/${ticket._id}`;
          const messageText = `Thank you for booking tickets for our event:\n*${event.name}*\n\nDate: ${ticket.bookingDate}\nTime: ${event.time}\nTotal People: ${ticket.numberOfPeople}\n\nShow this E-Ticket QR Code at the entrance to check in:\n${ticketUrl}`;
          
          sendWhatsAppMessage(ticket.customerPhone, messageText).catch(waErr => {
            console.error("WhatsApp Ticket Confirmation send failed (non-recurring event):", waErr);
          });
        }
      } catch (waErr) {
        console.error("WhatsApp Ticket Confirmation hook crash prevented:", waErr);
      }

      return NextResponse.json({
        success: true,
        ticket: {
          ticketId: ticket.ticketId,
          _id: ticket._id,
        },
      });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
