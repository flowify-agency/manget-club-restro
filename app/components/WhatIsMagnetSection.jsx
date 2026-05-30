'use client';

import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import OrbitImages from './OrbitImages';

gsap.registerPlugin(ScrollTrigger);

const orbitImages = [
  "/imgs/OrbitImages/1.jpeg",
  "/imgs/OrbitImages/2.jpeg",
  "/imgs/OrbitImages/3.jpeg",
  "/imgs/OrbitImages/4.jpeg",
  "/imgs/OrbitImages/5.jpeg",
  "/imgs/OrbitImages/6.jpeg",
  "/imgs/OrbitImages/7.jpeg",
  "/imgs/OrbitImages/8.jpeg",
];

export default function WhatIsMagnetSection() {
  const containerRef = useRef(null);
  const headingRef = useRef(null);
  const descRef = useRef(null);
  const orbitRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const heading = headingRef.current;
    const desc = descRef.current;
    const orbit = orbitRef.current;
    if (!container || !heading || !desc || !orbit) return;

    // Heading: fly in from top-left → center
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top bottom',
        end: 'center center',
        scrub: 0.15,  // matches MagnetCorner's scrub for perfect sync
      },
    });

    tl.fromTo(
      heading,
      {
        x: '-40vw',
        y: '-40vh',
        scale: 0.5,
        opacity: 0,
      },
      {
        x: '0vw',
        y: '0vh',
        scale: 1,
        opacity: 1,
        ease: 'power2.inOut',
        duration: 1,
      },
      0
    );

    tl.fromTo(
      orbit,
      { opacity: 0, scale: 0.5 },
      { opacity: 1, scale: 1, ease: 'power2.inOut', duration: 1 },
      0
    );

    // Description text fades in at the very end
    const descTl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'center center',
        end: 'center+=100 center',
        scrub: 0.15,
      },
    });

    descTl.fromTo(
      desc,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, ease: 'power1.out', duration: 1 },
      0
    );

    return () => {
      tl.kill();
      descTl.kill();
    };
  }, []);

  return (
    <section
      id="what-is-magnet"
      ref={containerRef}
      className="relative h-screen w-full bg-void flex items-center justify-center overflow-hidden"
    >
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 z-0 bg-linear-to-b from-transparent via-void-surface to-void pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Orbiting Images */}
      <div 
        ref={orbitRef}
        className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none"
        style={{ opacity: 0 }}
      >
        <OrbitImages
          images={orbitImages}
          shape="ellipse"
          radiusX={600}
          radiusY={300}
          rotation={-12}
          duration={35}
          itemSize={220}
          showPath={true}
          pathColor="rgba(255, 255, 255, 0.08)"
          responsive={true}
          className="w-full max-w-[1200px]"
        />
      </div>

      {/* Heading Container */}
      <div
        ref={headingRef}
        className="absolute z-20 pointer-events-none text-center flex flex-col items-center justify-center"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
      >
        <h2
          className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-black uppercase text-gold-gradient tracking-tighter leading-[1.1] md:leading-[0.9]"
          style={{ fontFamily: "'Syncopate', sans-serif" }}
        >
          About Us<br />Magnet?
        </h2>
      </div>

      {/* Description text — fades in after assembly */}
      <div
        ref={descRef}
        className="absolute bottom-20 left-1/2 -translate-x-1/2 text-center z-30 w-full max-w-md"
        style={{ opacity: 0 }}
      >
        <p className="text-white/90 font-body px-6 text-xs sm:text-sm md:text-base leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          The Best restaurant with the biggest club in Bihar Magnet, best for everything
          <br />
          Event • Party • Restro • Club
        </p>
      </div>
    </section>
  );
}
