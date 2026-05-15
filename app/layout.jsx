import './globals.css';
import Footer from './components/Footer';
import ClickSpark from './components/ClickSpark';
import StaggeredMenu from './components/StaggeredMenu';

export const metadata = {
  title: 'MAGNET — Club & Restro',
  description:
    'Magnet Club & Restro — Where luxury dining meets electrifying nightlife. Experience fine cuisine by day and an underground club scene by night.',
  keywords:
    'Magnet Club, Restro, luxury dining, nightclub, fine dining, DJ sets, nightlife',
};

export default function RootLayout({ children }) {
  const menuItems = [
    { label: 'Home', ariaLabel: 'Go to home page', link: '/' },
    { label: 'Event', ariaLabel: 'Learn about Magnet', link: '/#what-is-magnet' },
    { label: 'Order', ariaLabel: 'Food Ordering', link: '/Order' },
    { label: 'Tickets', ariaLabel: 'Book Tickets', link: '/Tickets' },
    { label: 'Contact', ariaLabel: 'Get in touch', link: '/Contact' },
  ];

  const socialItems = [
    { label: 'Instagram', link: 'https://instagram.com' },
    { label: 'Facebook', link: 'https://facebook.com' },
    { label: 'Twitter', link: 'https://twitter.com' },
  ];

  return (
    <html lang="en">
      <head>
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
      </head>
      <body>
        <ClickSpark
          sparkColor="#D72638"
          sparkSize={12}
          sparkRadius={20}
          sparkCount={8}
          duration={400}
        >
          <StaggeredMenu
            position="right"
            items={menuItems}
            socialItems={socialItems}
            displaySocials={true}
            displayItemNumbering={true}
            menuButtonColor="#fff"
            openMenuButtonColor="#000"
            changeMenuColorOnOpen={true}
            colors={['#D72638', '#5227FF']}
            logoUrl="/imgs/magnet-logo-white.svg"
            accentColor="#D72638"
            isFixed={true}
          />
          {children}
          <Footer />
        </ClickSpark>
      </body>
    </html>
  );
}
