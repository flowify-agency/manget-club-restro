import ReservationsClient from './ReservationsClient';

export const metadata = {
  title: 'Book a Table & Private Space | Magnet Club & Restro Patna',
  description: 'Reserve a premium family table or book an exclusive private VIP lounge at Magnet Club & Restro on Boring Road, Patna. Quick and simple reservation.',
  alternates: {
    canonical: 'https://magnetclubandrestro.com/Reservations',
  },
  openGraph: {
    title: 'Table & Private Space Booking | Magnet Club & Restro Patna',
    description: 'Book your premium dining or private party experience in Patna directly online.',
    url: 'https://magnetclubandrestro.com/Reservations',
  }
};

export default function ReservationsPage() {
  return <ReservationsClient />;
}
