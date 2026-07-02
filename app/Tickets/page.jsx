import TicketsClient from './TicketsClient';
import dbConnect from '@/lib/mongodb';
import Event from '@/lib/models/Event';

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
  return <TicketsClient searchParams={resolvedParams} />;
}
