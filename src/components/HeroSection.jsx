import { Suspense, lazy, useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import MagneticButton from './MagneticButton'
import Magnet from './Magnet'
const MagneticOrb = lazy(() => import('./MagneticOrb'))

function OrbFallback() {
  return null
}

export default function HeroSection() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden">
      {/* 3D Canvas — commented out for now */}
      {/* {!isMobile ? (
        <div className="absolute inset-0 z-0">
          <Canvas
            camera={{ position: [0, 0, 5], fov: 50 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ background: 'transparent' }}
          >
            <Suspense fallback={<OrbFallback />}>
              <MagneticOrb />
              <Preload all />
            </Suspense>
          </Canvas>
        </div>
      ) : (
        <div className="absolute inset-0 z-0 mobile-glow" />
      )} */}
      {/* Left side video — faded edges */}
      <div
        className="absolute top-0 left-0 w-[50%] h-full z-[1] pointer-events-none"
        style={{
          WebkitMaskImage: 'linear-gradient(to right, black 0%, rgba(0,0,0,0.8) 50%, transparent 95%)',
          maskImage: 'linear-gradient(to right, black 0%, rgba(0,0,0,0.8) 50%, transparent 95%)',
        }}
      >
        <video
          src="/videos/video-left.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      </div>

      {/* Right side video — faded edges */}
      <div
        className="absolute top-0 right-0 w-[50%] h-full z-[1] pointer-events-none"
        style={{
          WebkitMaskImage: 'linear-gradient(to left, black 0%, rgba(0,0,0,0.8) 50%, transparent 95%)',
          maskImage: 'linear-gradient(to left, black 0%, rgba(0,0,0,0.8) 50%, transparent 95%)',
        }}
      >
        <video
          src="/videos/video-right.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      </div>

      {/* Dark gradient overlays */}
      <div className="absolute inset-0 z-[2] bg-gradient-to-b from-void/20 via-transparent to-void pointer-events-none" />
      <div className="absolute inset-0 z-[2] bg-gradient-to-r from-void/30 via-transparent to-void/30 pointer-events-none" />
      
      {/* Central seam black fade so videos merge perfectly */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[40%] md:w-[30%] -translate-x-1/2 z-[2] bg-gradient-to-r from-transparent via-void to-transparent pointer-events-none" />

      {/* Decorative grid lines */}
      <div className="absolute inset-0 z-[1] opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(rgba(215,38,56,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(215,38,56,0.3) 1px, transparent 1px)',
        backgroundSize: '100px 100px'
      }} />

      {/* Vertical wavy line behind the blob */}
      <div className="absolute inset-0 z-[1] flex items-center justify-center pointer-events-none">
        <svg
          viewBox="0 0 100 1000"
          className="h-full w-auto absolute"
          preserveAspectRatio="none"
          style={{ opacity: 0.15 }}
        >
          <motion.path
            d="M50,0 C10,100 90,200 50,300 C10,400 90,500 50,600 C10,700 90,800 50,900 C30,950 60,980 50,1000"
            fill="none"
            stroke="url(#wavyGradientV)"
            strokeWidth="3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: 0.5, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="wavyGradientV" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="15%" stopColor="#D72638" />
              <stop offset="50%" stopColor="#F04D5E" />
              <stop offset="85%" stopColor="#D72638" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-6 text-center">
        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mb-6"
        >
          <span className="inline-flex items-center gap-3 text-text-muted text-xs sm:text-sm tracking-[0.4em] uppercase font-heading">
            <span className="w-8 h-px bg-gold/40" />
            Where gravity doesn't apply
            <span className="w-8 h-px bg-gold/40" />
          </span>
        </motion.div>

        {/* Main Title */}
        <Magnet padding={80} magnetStrength={4}>
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="font-heading font-black tracking-tighter uppercase leading-none inline-block"
          >
            <span className="block text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] text-gold-gradient" style={{ fontFamily: "'Syncopate', sans-serif", letterSpacing: "-0.05em" }}>
              MAGNET
            </span>
          </motion.h1>
        </Magnet>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="mt-4 text-text-secondary text-base sm:text-lg md:text-xl font-light tracking-wide max-w-xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Club & Restro — Fine Dining by Day, Electric Nights After Dark
        </motion.p>

        {/* CTA */}


        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-text-muted text-[10px] tracking-[0.3em] uppercase font-heading">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown size={18} className="text-gold/50" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
