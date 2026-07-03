import TicketsClient from './TicketsClient';
import dbConnect from '@/lib/mongodb';
import Event from '@/lib/models/Event';
import EventBooking from '@/lib/models/EventBooking';

export async function generateMetadata({ searchParams }) {
  const resolvedParams = await searchParams;
  const book = resolvedParams?.book || resolvedParams?.event;
  
  if (book) {
    try {
      await dbConnect();
      const event = await Event.findById(book);
      if (event) {
        // Construct the full URL for the image preview
        let imageUrl = event.coverImage || '/imgs/magnet-og.jpg';
        if (imageUrl && !imageUrl.startsWith('http')) {
          imageUrl = `https://magnetclubandrestro.com${imageUrl}`;
        }
        
        return {
          title: `Book Tickets: ${event.name} | Magnet Club Patna`,
          description: event.description || `Buy entry passes and book spots for ${event.name} at Magnet Club & Restro, Boring Road, Patna.`,
          alternates: {
            canonical: `https://magnetclubandrestro.com/Tickets?book=${book}`,
          },
          openGraph: {
            title: `${event.name} - Online Ticket Booking`,
            description: event.description || `Book entry tickets for ${event.name} at Magnet Club & Restro.`,
            url: `https://magnetclubandrestro.com/Tickets?book=${book}`,
            images: [
              {
                url: imageUrl,
                width: 1200,
                height: 630,
                alt: event.name,
              }
            ],
          }
        };
      }
    } catch (e) {
      console.error('Error generating event metadata:', e);
    }
  }

  // Fallback default metadata
  return {
    title: 'DJ Nights & Event Tickets | Magnet Club & Restro Patna',
    description: 'Book entry tickets for upcoming high-energy DJ nights, exclusive parties, and live experiences at Magnet Club & Restro on Boring Road, Patna.',
    alternates: {
      canonical: 'https://magnetclubandrestro.com/Tickets',
    },
    openGraph: {
      title: 'Events & Club DJ Night Tickets | Magnet Club Patna',
      description: 'Book your entry tickets for top nightlife experiences in Patna online.',
      url: 'https://magnetclubandrestro.com/Tickets',
      images: [
        {
          url: 'https://magnetclubandrestro.com/imgs/magnet-og.jpg',
          width: 1200,
          height: 630,
          alt: 'Magnet Club & Restro',
        }
      ]
    }
  };
}

export default async function TicketsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  let initialEvents = [];

  try {
    await dbConnect();
    // Query event data on the server side for SSR and SEO
    const rawEvents = await Event.find({ isActive: true });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const eventsList = [];

    for (const event of rawEvents) {
      if (!event.isRecurring) {
        if (event.date && new Date(event.date) >= today) {
          eventsList.push(event.toObject());
        }
      } else {
        const start = new Date(event.startDate || today);
        if (start < today) {
          start.setTime(today.getTime());
        }
        
        const horizonDays = 30;
        const maxHorizon = new Date(today.getTime() + horizonDays * 24 * 60 * 60 * 1000);
        const end = event.endDate ? new Date(event.endDate) : maxHorizon;
        const limit = end < maxHorizon ? end : maxHorizon;

        const bookings = await EventBooking.find({
          eventId: event._id,
          date: { $gte: start.toISOString().split('T')[0], $lte: limit.toISOString().split('T')[0] }
        });
        
        const bookingMap = {};
        bookings.forEach(b => {
          bookingMap[b.date] = b.bookingsCount;
        });

        const current = new Date(start);
        while (current <= limit) {
          const dayOfWeek = current.getDay();
          if (event.recurringDays.includes(dayOfWeek)) {
            const dateStr = current.toISOString().split('T')[0];
            const bookingsCount = bookingMap[dateStr] || 0;

            const occurrence = event.toObject();
            occurrence._id = `${event._id}_${dateStr}`;
            occurrence.date = new Date(current);
            occurrence.currentBookings = bookingsCount;
            occurrence.isRecurringOccurrence = true;
            occurrence.parentEventId = event._id.toString();

            eventsList.push(occurrence);
          }
          current.setDate(current.getDate() + 1);
        }
      }
    }

    eventsList.sort((a, b) => new Date(a.date) - new Date(b.date));
    initialEvents = JSON.parse(JSON.stringify(eventsList));
  } catch (err) {
    console.error('Error fetching initial events on server:', err);
  }

  return <TicketsClient initialEvents={initialEvents} searchParams={resolvedParams} />;
}
