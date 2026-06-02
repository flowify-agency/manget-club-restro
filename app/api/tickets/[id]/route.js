import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Ticket from '@/lib/models/Ticket';
import Event from '@/lib/models/Event';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

// GET ticket by ticketId
export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Support lookup by either 24-character MongoDB ObjectId or 6-digit short ticketId
    let query = {};
    if (id && id.length === 24 && /^[0-9a-fA-F]{24}$/.test(id)) {
      query = { _id: id };
    } else {
      query = { ticketId: id };
    }

    const ticket = await Ticket.findOne(query).populate('eventId');

    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, ticket });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
