import dbConnect from '../../../lib/mongodb';
import Reservation from '../../../lib/models/Reservation';

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();

    const {
      bookingType,
      name,
      phone,
      email,
      date,
      timeSlot,
      guestsCount,
      zoneName,
      tableNumber,
      eventType,
      specialRequests
    } = body;

    // Validation
    if (!bookingType || !name || !phone || !email || !date || !timeSlot || !guestsCount) {
      return Response.json({ success: false, error: 'Missing required reservation fields' }, { status: 400 });
    }

    const reservation = await Reservation.create({
      bookingType,
      name,
      phone,
      email,
      date: new Date(date),
      timeSlot,
      guestsCount: Number(guestsCount),
      zoneName: bookingType === 'table' ? zoneName : null,
      tableNumber: bookingType === 'table' ? tableNumber : null,
      eventType: bookingType === 'private_space' ? eventType : null,
      specialRequests: specialRequests || ''
    });

    return Response.json({ success: true, reservation });
  } catch (err) {
    console.error('Reservation API Error:', err);
    return Response.json({ success: false, error: err.message || 'Server error reserving spot' }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');

    let query = {};
    if (phone) {
      query.phone = phone;
    }

    const reservations = await Reservation.find(query).sort({ date: -1 });
    return Response.json({ success: true, reservations });
  } catch (err) {
    console.error('Get Reservations Error:', err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
