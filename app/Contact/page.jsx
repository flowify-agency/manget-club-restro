import ContactClient from './ContactClient';

export const metadata = {
  title: 'Contact Us & Location Map | Magnet Club & Restro Patna',
  description: 'Get in touch with Magnet Club & Restro on Boring Road, Patna. Find our phone number, WhatsApp contact link, operating hours, and location map.',
  alternates: {
    canonical: 'https://magnetclubandrestro.com/Contact',
  },
  openGraph: {
    title: 'Contact Magnet Club & Restro | Patna Location',
    description: 'Find phone numbers, opening hours, and location address for Magnet Club & Restro in Patna.',
    url: 'https://magnetclubandrestro.com/Contact',
  }
};

export default function ContactPage() {
  return <ContactClient />;
}
