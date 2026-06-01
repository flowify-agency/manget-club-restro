import './globals.css';
import ConditionalFooter from './components/ConditionalFooter';
import ClickSpark from './components/ClickSpark';
import ConditionalMenu from './components/ConditionalMenu';
import PageVisitLogger from './components/PageVisitLogger';
import { Suspense } from 'react';

export const metadata = {
  metadataBase: new URL('https://magnetclubandrestro.com'),
  title: 'Best Restaurant & Nightclub in Patna | Magnet Club & Restro',
  description:
    'Experience the best restaurant, cafe, and nightclub in Patna. Visit Magnet Club & Restro on Boring Road for luxury dining, rooftop views, and DJ nights. Book your table now!',
  keywords:
    'Magnet Club, Magnet Club and Restro, Magnet Restro Patna, best restaurant in Patna, nightclub in Patna, clubs in Patna, Boring Road restaurants, GV Mall Patna, cafe near me Patna, luxury dining Patna, fine dining Patna, rooftop restaurant Patna, DJ night Patna, nightlife Patna, party place Patna, birthday party venue Patna, private dining Patna, family restaurant Patna, North Indian food Patna, continental food Patna, Sri Krishna Puri restaurants, best food in Patna, online food order Patna, table booking Patna, event tickets Patna',
  alternates: {
    canonical: 'https://magnetclubandrestro.com',
    languages: {
      'en-IN': 'https://magnetclubandrestro.com',
    },
  },
  openGraph: {
    title: 'Magnet Club & Restro | Premium Dining & Nightlife in Patna',
    description: 'Experience the best restaurant, cafe, and nightclub in Patna on Boring Road.',
    url: 'https://magnetclubandrestro.com',
    siteName: 'Magnet Club & Restro',
    images: [
      {
        url: '/imgs/of_logo.jpg',
        width: 1200,
        height: 630,
        alt: 'Magnet Club & Restro Patna',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  icons: {
    icon: '/of_logo-modified.png',
    shortcut: '/of_logo-modified.png',
    apple: '/of_logo-modified.png',
  },
};

export default function RootLayout({ children }) {
  const menuItems = [
    { label: 'Home', ariaLabel: 'Go to home page', link: '/' },
    { label: 'Orders', ariaLabel: 'Food Ordering', link: '/Order' },
    { label: 'Tickets', ariaLabel: 'Book Tickets', link: '/Tickets' },
    { label: 'Bookings', ariaLabel: 'Table & Private Space Booking', link: '/Reservations' },
    { label: 'FAQ', ariaLabel: 'Frequently Asked Questions', link: '/FAQ' },
    { label: 'Blog', ariaLabel: 'Read our blog', link: '/Blog' },
    { label: 'Contact', ariaLabel: 'Get in touch', link: '/Contact' },
  ];

  const socialItems = [
    { label: 'Instagram', link: 'https://www.instagram.com/magnet__club__restro/' },
    { label: 'Zomato', link: 'https://www.zomato.com/patna/magnet-club-restro-sri-krishnapuri' },
    { label: 'Swiggy', link: 'https://www.swiggy.com/city/patna/magnet-club-and-restro-srikrishnapuri-rest1243039' },
  ];

  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#D72638" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Space+Grotesk:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["Restaurant", "NightClub"],
              "name": "Magnet Club & Restro",
              "url": "https://magnetclubandrestro.com",
              "telephone": "+91-9241221332",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Ground Floor, G V Mall, Boring Rd",
                "addressLocality": "Patna",
                "addressRegion": "Bihar",
                "postalCode": "800001",
                "addressCountry": "IN"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": 25.612666,
                "longitude": 85.1185213
              },
              "openingHoursSpecification": [
                { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"], "opens": "11:00", "closes": "22:00" }
              ],
              "servesCuisine": "North Indian, Continental, Multi-Cuisine",
              "priceRange": "₹₹₹",
              "hasMap": "https://www.google.com/maps/place/Magnet+Club+%26+Restro/@25.612666,85.1159464,17z",
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.5",
                "reviewCount": "250"
              },
              "sameAs": [
                "https://www.instagram.com/magnet__club__restro/",
                "https://www.zomato.com/patna/magnet-club-restro-sri-krishnapuri",
                "https://www.justdial.com/Patna/Magnet-Club-And-Restro-Sri-Krishnapuri/0612PX612-X612-251010223746-G6J6_BZDET",
                "https://www.swiggy.com/city/patna/magnet-club-and-restro-srikrishnapuri-rest1243039",
                "https://www.eazydiner.com/patna/magnet-club-restro-sri-krishna-puri-patna-709499"
              ]
            })
          }}
        />
      </head>
      <body>
        <ClickSpark
          sparkColor="#D72638"
          sparkSize={12}
          sparkRadius={20}
          sparkCount={8}
          duration={400}
        >
          <Suspense fallback={null}>
            <PageVisitLogger />
          </Suspense>
          <ConditionalMenu
            menuItems={menuItems}
            socialItems={socialItems}
            menuButtonColor="#fff"
            openMenuButtonColor="#000"
            colors={['#D72638', '#5227FF']}
            logoUrl="/imgs/magnet-logo-white.svg"
            accentColor="#D72638"
          />
          {children}
          <ConditionalFooter />
        </ClickSpark>
      </body>
    </html>
  );
}
