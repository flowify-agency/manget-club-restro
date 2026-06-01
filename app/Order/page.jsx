import OrderClient from './OrderClient';

export const metadata = {
  title: 'Order Food Online & Table Dine-in | Magnet Club & Restro Patna',
  description: 'Order premium North Indian, Continental, and Pan-Asian cuisines online, or select table dine-in options at Magnet Club & Restro Boring Road, Patna.',
  alternates: {
    canonical: 'https://magnetclubandrestro.com/Order',
  },
  openGraph: {
    title: 'Order Food Online & Dine-in | Magnet Club Patna',
    description: 'Select delivery or dine-in/takeaway online from the best restaurant in Patna.',
    url: 'https://magnetclubandrestro.com/Order',
  }
};

export default function OrderPage() {
  return <OrderClient />;
}
