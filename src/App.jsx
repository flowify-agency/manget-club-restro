import ClickSpark from './components/ClickSpark'
import MagnetCorner from './components/MagnetCorner'
import HeroSection from './components/HeroSection'
import WhatIsMagnetSection from './components/WhatIsMagnetSection'

export default function App() {
  return (
    <div className="relative min-h-screen bg-void w-full overflow-x-hidden">
      <ClickSpark
        sparkColor="#D72638"
        sparkSize={12}
        sparkRadius={20}
        sparkCount={8}
        duration={400}
      >
        {/* 3D Magnet logo in top-left corner */}
        <MagnetCorner />

        <main>
          <HeroSection />
          <WhatIsMagnetSection />
        </main>
      </ClickSpark>

    </div>
  )
}
