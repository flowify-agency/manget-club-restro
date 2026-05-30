'use client';

import { Suspense, lazy, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Preload } from '@react-three/drei';
import { motion } from 'framer-motion';
import { ChevronDown, Clock, MapPin, Phone, Music, Utensils } from 'lucide-react';
import Link from 'next/link';
import MagneticButton from './MagneticButton';
import Magnet from './Magnet';
const MagneticOrb = lazy(() => import('./MagneticOrb'));

function OrbFallback() {
  return null;
}

export default function HeroSection() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  return (
    <section id="hero" className="relative h-dvh w-full overflow-hidden">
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

      {/* Dark gradient overlays */}
      <div className="absolute inset-0 z-2 bg-linear-to-b from-void/20 via-transparent to-void pointer-events-none" />
      <div className="absolute inset-0 z-2 bg-linear-to-r from-void/30 via-transparent to-void/30 pointer-events-none" />

      {/* Central seam black fade so videos merge perfectly */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[40%] md:w-[30%] -translate-x-1/2 z-2 bg-linear-to-r from-transparent via-void to-transparent pointer-events-none" />

      {/* Decorative grid lines */}
      <div className="absolute inset-0 z-1 opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(rgba(215,38,56,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(215,38,56,0.3) 1px, transparent 1px)',
        backgroundSize: '100px 100px'
      }} />

      {/* Vertical wavy line behind the blob */}
      <div className="absolute inset-0 z-1 flex items-center justify-center pointer-events-none">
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
          <span className="flex flex-col sm:flex-row items-center gap-3 text-text-muted text-xs sm:text-sm tracking-[0.18em] sm:tracking-[0.4em] uppercase font-heading text-center px-4">
            <span className="hidden sm:inline-block w-8 h-px bg-gold/40" />
            The Only Place Patna Needs
            <span className="hidden sm:inline-block w-8 h-px bg-gold/40" />
          </span>
        </motion.div>

        {/* Main Title */}
        <Magnet padding={80} magnetStrength={4}>
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="londrina-shadow-regular  tracking-tighter uppercase leading-none inline-block"
          >
            <span className="sr-only">Magnet Club & Restro - Best Restaurant & Club in Patna</span>
            <span className="block text-7xl londrina-shadow-regular sm:text-7xl md:text-8xl lg:text-[10rem] text-gold-gradient" aria-hidden="true" >
              MAGNET
            </span>
            <span className="block text-xs sm:text-sm md:text-base font-heading tracking-[0.4em] text-text-secondary uppercase mt-2 sm:mt-3 font-medium" aria-hidden="true">
              Club & Restro
            </span>
          </motion.h1>
        </Magnet>

        {/* CTA Buttons */}
      

        {/* Quick Info Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="w-full max-w-4xl px  mt-6 mb-6"
        >
          <div className="rounded-2xl p- sm:p- flex flex-col md:flex-row items-center justify-center gap-2 relative overflow-hidden">
            <div className="absolute inset-0 bg-linear-to-r opacity-40 pointer-events-none" />
            
            {/* Location */}
            <div className="flex items-center justify-center gap-0 w-full md:w-auto text-center">
              <div className="text-center">
                <p className="text-[10px] tracking-wider text-text-muted uppercase font-heading font-semibold">Location</p>
                <p className="text-xs sm:text-sm text-text-secondary font-medium">GV Mall, Boring Road, Patna</p>
              </div>
            </div>

            {/* Timings */}
            <div className="flex items-center justify-center gap-3 w-full md:w-auto text-center">
              <div className="text-center">
                <p className="text-[10px] tracking-wider text-text-muted uppercase font-heading font-semibold">Hours</p>
                <p className="text-xs sm:text-sm text-text-secondary font-medium">Daily: 11 AM - 11 PM (Club: Sat-Sun 6 PM-11 PM)</p>
              </div>
            </div>

            {/* Contact */}
            <div className="flex items-center justify-center gap-3 w-full md:w-auto text-center">
              <div className="text-center">
                <p className="text-[10px] tracking-wider text-text-muted uppercase font-heading font-semibold">Call Reservations</p>
                <a href="tel:+919241221332" className="text-xs sm:text-sm text-text-secondary font-medium hover:text-white transition-colors">+91 92412 21332</a>
              </div>
            </div>
          </div>
        </motion.div>
  <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex gap-0 mt-0 w-full max-w-md px-4 sm:px-0"
        >
          <Link href="/Tickets" className="flex-1">
            <button className="w-full flex items-center justify-center gap-0 px-4 py-4 rounded-xl  text-white text-xs sm:text-sm font-semibold tracking-wider uppercase transition-all duration-300 hover:shadow-[0_0_20px_rgba(215,38,56,0.5)] active:scale-[0.98] cursor-pointer" style={{ fontFamily: "'Syncopate', sans-serif" }}>
             
              Book Tickets
            </button>
          </Link>
          <Link href="/Reservations?where=homepagectr" className="flex-1">
            <button className="w-full flex items-center justify-center gap-0 px-4 py-4 rounded-xl text-white text-xs sm:text-sm font-semibold tracking-wider uppercase transition-all duration-300 active:scale-[0.98] cursor-pointer" style={{ fontFamily: "'Syncopate', sans-serif" }}>
           
              Book Table
            </button>
          </Link>
        </motion.div>
        {/* Scroll indicator */}
        {/* Scroll indicator with Last Order button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3.5 z-20 pointer-events-auto"
        >
          <Link href="/Order/my-orders">
            <button className="px-4 py-2 rounded-full bg-void/80 backdrop-blur-xs text-[10px] text-red-900 hover:text-white font-semibold tracking-widest uppercase transition-all duration-300 hover:shadow-[0_0_15px_rgba(215,38,56,0.3)] active:scale-95 cursor-pointer" style={{ fontFamily: "'Syncopate', sans-serif" }}>
              Your Last Orders
            </button>
          </Link>
          <div className="flex flex-col items-center gap-1.5 pointer-events-none">
            <span className="text-text-muted text-[9px] tracking-[0.3em] uppercase font-heading">Scroll</span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown size={16} className="text-gold/50" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
