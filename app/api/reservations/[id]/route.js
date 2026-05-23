import dbConnect from '../../../../lib/mongodb';
import Reservation from '../../../../lib/models/Reservation';

export async function GET(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;

    if (!id) {
      return Response.json({ success: false, error: 'Missing reservation ID' }, { status: 400 });
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return Response.json({ success: false, error: 'Reservation not found' }, { status: 404 });
    }

    return Response.json({ success: true, reservation });
  } catch (err) {
    console.error('Get Reservation by ID Error:', err);
    return Response.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}
