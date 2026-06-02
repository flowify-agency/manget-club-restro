import dbConnect from '../../../lib/mongodb';
import Reservation from '../../../lib/models/Reservation';
import { sendWhatsAppMessage } from '../../../lib/whatsapp';

// Helper to parse timeSlot string (e.g. "1:00 PM - 3:00 PM (2 Hours)" or "1:00 PM (2 Hours)")
// Returns { startHour, duration, endHour } in 24-hour format
function parseTimeSlot(timeSlotStr) {
  if (!timeSlotStr) return null;

  // Extract duration (e.g. "(2 Hours)" or "(2 Hour)")
  const durationMatch = timeSlotStr.match(/\((\d+)\s*Hours?\)/i);
  const duration = durationMatch ? parseInt(durationMatch[1], 10) : 1;

  // Extract start time (e.g. "1:00 PM")
  const startPartMatch = timeSlotStr.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!startPartMatch) return null;

  let hour = parseInt(startPartMatch[1], 10);
  const minute = startPartMatch[2] ? parseInt(startPartMatch[2], 10) : 0;
  const ampm = startPartMatch[3].toUpperCase();

  if (ampm === 'PM' && hour !== 12) {
    hour += 12;
  }
  if (ampm === 'AM' && hour === 12) {
    hour = 0;
  }

  const startHour = hour + (minute / 60);
  const endHour = startHour + duration;

  return {
    startHour,
    duration,
    endHour
  };
}

// Helper to check if two time slot intervals overlap
function isOverlapping(slot1, slot2) {
  if (!slot1 || !slot2) return false;
  return slot1.startHour < slot2.endHour && slot2.startHour < slot1.endHour;
}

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
      specialRequests,
      referredBy
    } = body;

    // Validation
    if (!bookingType || !name || !phone || !email || !date || !timeSlot || !guestsCount) {
      return Response.json({ success: false, error: 'Missing required reservation fields' }, { status: 400 });
    }

    // Double-booking check for private space
    if (bookingType === 'private_space') {
      const requestedDate = new Date(date);
      const startOfDay = new Date(requestedDate);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(requestedDate);
      endOfDay.setUTCHours(23, 59, 59, 999);

      // Find all existing non-cancelled private space bookings on the same date
      const existingReservations = await Reservation.find({
        bookingType: 'private_space',
        status: { $ne: 'cancelled' },
        date: { $gte: startOfDay, $lte: endOfDay }
      });

      const requestedSlot = parseTimeSlot(timeSlot);
      if (requestedSlot) {
        for (const existing of existingReservations) {
          const existingSlot = parseTimeSlot(existing.timeSlot);
          if (existingSlot && isOverlapping(requestedSlot, existingSlot)) {
            const timeStr = existing.timeSlot.split('(')[0].trim();
            return Response.json({
              success: false,
              error: `The Private Space is already booked from ${timeStr} on this date. Please select another time.`
            }, { status: 400 });
          }
        }
      }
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
      eventType: eventType || null,
      specialRequests: specialRequests || '',
      referredBy: referredBy || null
    });

    // Auto WhatsApp Reservation Broadcast Hook
    try {
      if (reservation.phone) {
        const subPath = reservation.bookingType === 'table' ? 'table' : 'pvt_space';
        const reservationUrl = `magnetclubandrestro.com/Reservations/${subPath}/${reservation._id}`;
        
        const dateStr = new Date(reservation.date).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });

        let messageText = '';
        if (reservation.bookingType === 'table') {
          messageText = `Thank you for booking a table at *Magnet Club & Restro*!\n\n` +
                        `*Lead Guest:* ${reservation.name}\n` +
                        `*Seating Zone:* ${reservation.zoneName || 'Main Floor'} (Table ${reservation.tableNumber || 'Auto-Assigned'})\n` +
                        `*Date:* ${dateStr}\n` +
                        `*Time Slot:* ${reservation.timeSlot}\n` +
                        `*Total Guests:* ${reservation.guestsCount} People\n\n` +
                        `Here is your Seating Pass / E-Ticket:\n` +
                        `https://${reservationUrl}\n\n` +
                        `Present this E-Ticket QR Code at the reception desk to check in. Visit magnetclubandrestro.com for exclusive deals.`;
        } else {
          messageText = `Thank you for booking a Private Space at *Magnet Club & Restro*!\n\n` +
                        `*Lead Guest:* ${reservation.name}\n` +
                        `*Event Occasion:* ${reservation.eventType || 'Private Celebration'}\n` +
                        `*Date:* ${dateStr}\n` +
                        `*Time Slot:* ${reservation.timeSlot}\n` +
                        `*Total Guests:* ${reservation.guestsCount} People\n\n` +
                        `Here is your Seating Pass / E-Ticket:\n` +
                        `https://${reservationUrl}\n\n` +
                        `Present this E-Ticket QR Code at the private space entry to check in. Visit magnetclubandrestro.com for exclusive upgrades.`;
        }
        
        sendWhatsAppMessage(reservation.phone, messageText).catch(waErr => {
          console.error("WhatsApp Reservation Confirmation send failed:", waErr);
        });
      }
    } catch (waErr) {
      console.error("WhatsApp Reservation hook crash prevented:", waErr);
    }

    return Response.json({ success: true, reservation });
  } catch (err) {
    console.error('Reservation API Error:', err);
    return Response.json({ success: false, error: err.message || 'Server error reserving spot' }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    await dbConnect();

    // Dynamic Self-Healing Migration for Timezone Offset Bug
    try {
      const todayLocal = new Date();
      const todayLocalStr = todayLocal.toLocaleDateString('en-CA');
      const todayMidnight = new Date(todayLocalStr + 'T00:00:00.000Z');
      
      const yesterdayLocal = new Date(todayLocal);
      yesterdayLocal.setDate(yesterdayLocal.getDate() - 1);
      const yesterdayLocalStr = yesterdayLocal.toLocaleDateString('en-CA');
      const yesterdayMidnight = new Date(yesterdayLocalStr + 'T00:00:00.000Z');
      
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      await Reservation.updateMany(
        {
          date: yesterdayMidnight,
          createdAt: { $gte: startOfToday }
        },
        {
          $set: { date: todayMidnight }
        }
      );
    } catch (migErr) {
      console.error('Self-healing date migration error:', migErr);
    }

    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    const bookingType = searchParams.get('bookingType');
    const date = searchParams.get('date');

    // Mock reservation for test phone number 9876543210 with 2 guests (₹400 credit)
    if (phone === '9876543210') {
      return Response.json({
        success: true,
        reservations: [{
          _id: "mock-test-res-id",
          bookingType: bookingType || 'table',
          name: "John Doe",
          phone: "9876543210",
          email: "john.doe@example.com",
          date: new Date().toISOString(),
          timeSlot: "8:00 PM - 10:00 PM",
          guestsCount: 2,
          tableNumber: "Table 01",
          status: "confirmed"
        }]
      });
    }

    let query = {};
    if (phone) {
      query.phone = phone;
    }
    if (bookingType) {
      query.bookingType = bookingType;
    }
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setUTCHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const reservations = await Reservation.find(query).sort({ date: -1 });
    return Response.json({ success: true, reservations });
  } catch (err) {
    console.error('Get Reservations Error:', err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return Response.json({ success: false, error: 'Missing id or status' }, { status: 400 });
    }

    // Intercept check-in completed/seated transition to trigger WhatsApp notification
    if (status === 'completed') {
      const existingRes = await Reservation.findById(id);
      if (existingRes && existingRes.status !== 'completed' && existingRes.phone) {
        try {
          const subPath = existingRes.bookingType === 'table' ? 'table' : 'pvt_space';
          const reservationUrl = `magnetclubandrestro.com/Reservations/${subPath}/${existingRes._id}/bill`;
          
          const dateStr = new Date(existingRes.date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          });

          let messageText = '';
          if (existingRes.bookingType === 'table') {
            messageText = `Welcome to *Magnet Club & Restro*! 🎉\n\n` +
                          `Your table check-in is complete! We hope you have a spectacular dining experience.\n\n` +
                          `*Lead Guest:* ${existingRes.name}\n` +
                          `*Seating Zone:* ${existingRes.zoneName || 'Main Floor'} (Table ${existingRes.tableNumber || 'Assigned'})\n` +
                          `*Date:* ${dateStr}\n` +
                          `*Time Slot:* ${existingRes.timeSlot}\n\n` +
                          `Here is your finalized E-Bill / Receipt:\n` +
                          `https://${reservationUrl}\n\n` +
                          `Thank you for choosing Magnet Club & Restro!`;
          } else {
            messageText = `Welcome to *Magnet Club & Restro*! 🎉\n\n` +
                          `Your Private Space check-in is complete! Have a fantastic celebration.\n\n` +
                          `*Lead Guest:* ${existingRes.name}\n` +
                          `*Occasion:* ${existingRes.eventType || 'Private Space Celebration'}\n` +
                          `*Date:* ${dateStr}\n` +
                          `*Time Slot:* ${existingRes.timeSlot}\n\n` +
                          `Here is your finalized E-Bill / Receipt:\n` +
                          `https://${reservationUrl}\n\n` +
                          `Thank you for choosing Magnet Club & Restro!`;
          }

          sendWhatsAppMessage(existingRes.phone, messageText).catch(waErr => {
            console.error("WhatsApp Reservation Check-in E-bill send failed:", waErr);
          });
        } catch (waErr) {
          console.error("WhatsApp Reservation Check-in hook error:", waErr);
        }
      }
    }

    const reservation = await Reservation.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!reservation) {
      return Response.json({ success: false, error: 'Reservation not found' }, { status: 404 });
    }

    return Response.json({ success: true, reservation });
  } catch (err) {
    console.error('Update Reservation Error:', err);
    return Response.json({ success: false, error: err.message || 'Server error updating reservation' }, { status: 500 });
  }
}

