import { useState } from 'react'
import ClickSpark from './components/ClickSpark'
import MagnetCorner from './components/MagnetCorner'
import HeroSection from './components/HeroSection'
import WhatIsMagnetSection from './components/WhatIsMagnetSection'
import FeaturesSection from './components/FeaturesSection'
import Footer from './components/Footer'
import StaggeredMenu from './components/StaggeredMenu'
import LoadingScreen from './components/LoadingScreen'

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  const menuItems = [
    { label: 'Home', ariaLabel: 'Go to home page', link: '/' },
    { label: 'Event', ariaLabel: 'Learn about Magnet', link: '#about' },
    { label: 'Order', ariaLabel: 'Food Ordering', link: '#features' },
    { label: 'Tickets', ariaLabel: 'View our menu', link: '#menu' },
    { label: 'Contact', ariaLabel: 'Get in touch', link: '#contact' }
  ];

  const socialItems = [
    { label: 'Instagram', link: 'https://instagram.com' },
    { label: 'Facebook', link: 'https://facebook.com' },
    { label: 'Twitter', link: 'https://twitter.com' }
  ];

  return (
    <>
      {/* <LoadingScreen onLoadingComplete={() => setIsLoading(false)} /> */}
      
      {!isLoading && (
        <div className="relative min-h-screen bg-void w-full overflow-x-hidden">
          <ClickSpark
            sparkColor="#D72638"
            sparkSize={12}
            sparkRadius={20}
            sparkCount={8}
            duration={400}
          >
            {/* Staggered Menu Navigation */}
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
              onMenuOpen={() => console.log('Menu opened')}
              onMenuClose={() => console.log('Menu closed')}
            />

            {/* 3D Magnet logo in top-left corner */}
            <MagnetCorner />

            <main>
              <HeroSection />
              <WhatIsMagnetSection />
              <FeaturesSection />
            </main>
            <Footer />
          </ClickSpark>

        </div>
      )}
    </>
  )
}
