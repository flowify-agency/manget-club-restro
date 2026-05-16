import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/lib/models/Ticket';
import Event from '@/lib/models/Event';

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

    // Check event exists and has capacity
    const event = await Event.findById(eventId);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    if (event.currentBookings + numberOfPeople > event.maxCapacity) {
      return NextResponse.json({ success: false, error: 'Not enough spots available' }, { status: 400 });
    }

    // Create ticket
    const ticket = await Ticket.create({
      eventId,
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
    await Event.findByIdAndUpdate(eventId, {
      $inc: { currentBookings: numberOfPeople },
    });

    return NextResponse.json({
      success: true,
      ticket: {
        ticketId: ticket.ticketId,
        _id: ticket._id,
      },
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
