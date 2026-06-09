'use client';

import { useState } from 'react';
import BlurText from './components/BlurText';
import MagnetCorner from './components/MagnetCorner';
import HeroSection from './components/HeroSection';
import WhatIsMagnetSection from './components/WhatIsMagnetSection';
import FeaturedDishesSection from './components/FeaturedDishesSection';
import FeaturesSection from './components/FeaturesSection';
import AmbianceGallery from './components/AmbianceGallery';
import ReviewsSection from './components/ReviewsSection';
import LoadingScreen from './components/LoadingScreen';

export default function Page() {
  const [isLoading, setIsLoading] = useState(true);



  return (
    <>
      <LoadingScreen onLoadingComplete={() => setIsLoading(false)} />

      <div className={`relative min-h-screen bg-void w-full overflow-x-hidden ${isLoading ? 'h-screen overflow-hidden' : ''}`}>


          {/* 3D Magnet logo in top-left corner */}
          <MagnetCorner />

          <main>
            <HeroSection />
            <WhatIsMagnetSection />
            <FeaturedDishesSection />
            <FeaturesSection />
            {/* <AmbianceGallery /> */}
            <ReviewsSection />

            {/* SEO Content Section */}
            <section className="px-6 py-24 md:px-16 lg:px-24 bg-void text-text-primary border-t border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-gold-muted blur-[150px] opacity-20 pointer-events-none rounded-full" />
              <div className="max-w-4xl mx-auto relative z-10">
                <h2 className="text-3xl md:text-5xl font-heading text-gold-gradient mb-8 londrina-shadow-regular tracking-wide uppercase">
                  Discover the Best Restaurant & Nightclub in Patna
                </h2>
                
                <div className="space-y-6 text-sm md:text-base font-light text-text-secondary leading-relaxed">
                  <p>
                    Welcome to <strong>Magnet Club & Restro</strong>, widely recognized as the best restaurant in Patna and the city's premier nightlife destination. Located on the bustling Boring Road in the Ground Floor of G V Mall, Magnet offers an unparalleled experience that seamlessly blends luxury dining with electrifying entertainment. Whether you are searching for a family restaurant in Patna, a romantic cafe near me, or the top clubs in Patna for a weekend party, Magnet is your ultimate destination.
                  </p>
                  
                  <p>
                    <strong>Fine Dining & Diverse Cuisine</strong><br />
                    Our culinary team serves an exquisite array of dishes ranging from authentic North Indian delicacies and the best biryani in Patna to Continental favorites and Pan-Asian fusion. With a dedicated family dining area and a stunning rooftop restaurant view, Magnet provides the perfect ambiance for everything from intimate dates to large corporate gatherings.
                  </p>

                  <p>
                    <strong>The Ultimate Patna Nightlife Experience</strong><br />
                    As the sun sets, Magnet transforms into the best nightclub in Patna. Featuring a sleek VIP lounge, state-of-the-art sound systems, and live music, our club sets the standard for nightlife in Bihar. Join us for weekend DJ sets, exclusive private parties, and themed events that keep the energy high until late in the night. 
                  </p>

                  <p>
                    <strong>Celebrate Your Special Occasions</strong><br />
                    Looking for the perfect birthday venue in Patna? Need a private space for a corporate event or anniversary? Magnet Club & Restro offers customizable packages to make your celebrations unforgettable. Our premium service, paired with a sophisticated atmosphere, ensures that every guest receives VIP treatment from the moment they walk through our doors. Easily accessible from Fraser Road, Rajendra Nagar, and Dak Bungalow, we invite you to book your table or private event space today.
                  </p>
                </div>
              </div>
            </section>
          </main>
      </div>
    </>
  );
}
