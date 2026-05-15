'use client';

import { useState } from 'react';
import BlurText from './components/BlurText';
import MagnetCorner from './components/MagnetCorner';
import HeroSection from './components/HeroSection';
import WhatIsMagnetSection from './components/WhatIsMagnetSection';
import FeaturesSection from './components/FeaturesSection';
import LoadingScreen from './components/LoadingScreen';

export default function Page() {
  const [isLoading, setIsLoading] = useState(true);



  return (
    <>
      {/* <LoadingScreen onLoadingComplete={() => setIsLoading(false)} /> */}

      <div className="relative min-h-screen bg-void w-full overflow-x-hidden">


          {/* 3D Magnet logo in top-left corner */}
          <MagnetCorner />

          <main>
            <HeroSection />
            <WhatIsMagnetSection />
            <FeaturesSection />
          </main>
      </div>
    </>
  );
}
