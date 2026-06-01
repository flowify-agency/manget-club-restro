import TicketsClient from './TicketsClient';

export const metadata = {
  title: 'DJ Nights & Event Tickets | Magnet Club & Restro Patna',
  description: 'Book entry tickets for upcoming high-energy DJ nights, exclusive parties, and live experiences at Magnet Club & Restro on Boring Road, Patna.',
  alternates: {
    canonical: 'https://magnetclubandrestro.com/Tickets',
  },
  openGraph: {
    title: 'Events & Club DJ Night Tickets | Magnet Club Patna',
    description: 'Book your entry tickets for top nightlife experiences in Patna online.',
    url: 'https://magnetclubandrestro.com/Tickets',
  }
};

export default function TicketsPage() {
  return <TicketsClient />;
}
