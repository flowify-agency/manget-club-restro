import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/lib/models/Ticket';

// GET ticket by ticketId
export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const ticket = await Ticket.findOne({ ticketId: id }).populate('eventId');

    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, ticket });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
