import dbConnect from '../../../../lib/mongodb';
import Reservation from '../../../../lib/models/Reservation';

export async function GET(req, { params }) {
  try {
    await dbConnect();
    const { id } = await params;

    if (!id) {
      return Response.json({ success: false, error: 'Missing reservation ID' }, { status: 400 });
    }

    let reservation = null;
    const upperId = id.toUpperCase();

    if (upperId.startsWith('TB') || upperId.startsWith('PL')) {
      const isTable = upperId.startsWith('TB');
      const bookingType = isTable ? 'table' : 'private_space';
      const targetCode = parseInt(upperId.slice(2), 10);

      // Fetch all reservations matching this type to resolve the dynamic short ID
      const reservations = await Reservation.find({ bookingType });
      reservation = reservations.find(res => {
        const mongoIdStr = res._id.toString();
        const lastFourHex = mongoIdStr.slice(-4);
        const num = parseInt(lastFourHex, 16);
        const code = (isNaN(num) ? 0 : num) % 9000 + 1000;
        return code === targetCode;
      });
    } else if (id && id.length === 24 && /^[0-9a-fA-F]{24}$/.test(id)) {
      reservation = await Reservation.findById(id);
    }

    if (!reservation) {
      return Response.json({ success: false, error: 'Reservation not found' }, { status: 404 });
    }

    return Response.json({ success: true, reservation });
  } catch (err) {
    console.error('Get Reservation by ID Error:', err);
    return Response.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}
