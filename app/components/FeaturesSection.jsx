'use client';

import { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BlurText from './BlurText';
import MagicRings from './MagicRings';
// import GridScan from './GridScan';
import LightRays from './LightRays';
import LogoLoop from './LogoLoop';

gsap.registerPlugin(ScrollTrigger);

const foodLogos = [
  { src: "/imgs/f-5-food/bibimbub-cooking-food-svgrepo-com.svg", alt: "Bibimbub" },
  // { src: "/imgs/f-5-food/bread-burger-fast-svgrepo-com.svg", alt: "Burger" },
  // { src: "/imgs/f-5-food/cake-dessert-food-svgrepo-com.svg", alt: "Cake" },
  // { src: "/imgs/f-5-food/chicken-christmas-food-svgrepo-com.svg", alt: "Chicken" },
  { src: "/imgs/f-5-food/chow-food-mein-svgrepo-com.svg", alt: "Chow Mein" },
  { src: "/imgs/f-5-food/cooking-food-fried-svgrepo-com.svg", alt: "Fried Food" },
  // { src: "/imgs/f-5-food/corn-dog-food-food-and-restauran-svgrepo-com.svg", alt: "Corn Dog" },
  { src: "/imgs/f-5-food/curry-food-green-svgrepo-com.svg", alt: "Green Curry" },
  { src: "/imgs/f-5-food/curry-food-japan-svgrepo-com.svg", alt: "Japan Curry" },
  { src: "/imgs/f-5-food/egg-breakfast-food-svgrepo-com.svg", alt: "Egg" },
  // { src: "/imgs/f-5-food/fast-fastfood-food-svgrepo-com.svg", alt: "Fast Food" },
  // { src: "/imgs/f-5-food/food-coconut-svgrepo-com.svg", alt: "Coconut" },
  // { src: "/imgs/f-5-food/food-color-beer-95-svgrepo-com.svg", alt: "Beer" },
  // { src: "/imgs/f-5-food/food-color-sushi-svgrepo-com.svg", alt: "Sushi" },
  // { src: "/imgs/f-5-food/food-food-and-restauran-restauran-menu-svgrepo-com (1).svg", alt: "Menu" },
  { src: "/imgs/f-5-food/food-gyoza-japanese-food-svgrepo-com.svg", alt: "Gyoza" },
  // { src: "/imgs/f-5-food/food-japan-japanese-svgrepo-com.svg", alt: "Japanese Food" },
  { src: "/imgs/f-5-food/food-svgrepo-com.svg", alt: "Food" },
  // { src: "/imgs/f-5-food/food-wine-cheese-bread-national-culture-paris-svgrepo-com.svg", alt: "Wine and Cheese" },
  { src: "/imgs/f-5-food/ice-cream-ice-food-svgrepo-com.svg", alt: "Ice Cream" },
];


export default function FeaturesSection() {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate the text contents as they come into view
      const features = gsap.utils.toArray('.feature-content');
      
      features.forEach((feature, i) => {
        gsap.fromTo(
          feature,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            scrollTrigger: {
              trigger: feature,
              start: 'top 80%',
              end: 'center center',
              scrub: 0.15,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="features-section" ref={containerRef} className="relative w-full bg-void">
      {/* Interactive Magic Rings Background */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <div className="sticky top-0 h-screen w-full">
          <MagicRings
            color="#D72638"
            colorTwo="#9B59F0"
            ringCount={7}
            speed={0.5}
            attenuation={15}
            lineThickness={3}
            baseRadius={0.3}
            radiusStep={0.12}
            scaleRate={0.08}
            opacity={0.6}
            followMouse={true}
            mouseInfluence={0.5}
            hoverScale={1.3}
          />
        </div>
      </div>

      {/* Sticky Bottom Tagline Overlay */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <div className="sticky top-0 h-screen w-full flex flex-col justify-end pb-8 sm:pb-12 items-center">
          <span className="text-[9px] sm:text-[11px] tracking-[0.25em] text-white/60 uppercase font-heading text-center px-6 select-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            The biggest club and the best for everything • Event • Party • Restro • Club
          </span>
        </div>
      </div>
      {/* Feature 1 */}
      <div 
        id="feature-1" 
        className="relative z-10 h-screen w-full flex flex-col items-center justify-end pb-[180px] md:flex-row md:items-center md:justify-end md:pb-0 pointer-events-none"
      >
        {/* Background Image with Opacity */}
    <video
  autoPlay
  loop
  muted
  playsInline
  className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none z-0"
>
  <source src="/videos/video-left.mp4" type="video/mp4" />
</video>

        {/* Top & Bottom Fade Gradients for smooth merging */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-linear-to-b from-void to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-t from-void to-transparent z-10 pointer-events-none" />

        <div className="relative z-20 w-full max-w-md md:max-w-2xl feature-content text-center px-6 md:text-right md:px-0 md:pr-24 pointer-events-auto">
          <div style={{ fontFamily: "'Syncopate', sans-serif" }}>
            <BlurText 
              text="Patna's Only Club That Matters" 
              delay={200} 
              direction="bottom"
              className="mt-6 text-2xl sm:text-3xl md:text-4xl text-white londrina-shadow-regular mx-auto md:ml-auto max-w-lg justify-center md:justify-end" 
            />
          </div>
          <BlurText 
            text={`From laid-back evenings to Patna's biggest nightlife experience — every Saturday & Sunday, 6 PM to 11 PM.\n`}
            delay={40}
            direction="bottom"
            className="mt-4 text-xs sm:text-sm md:text-xl arimo-700 text-text-secondary font-body mx-auto md:ml-auto max-w-lg justify-center md:justify-end"
          />
          <div className="mt-8 flex justify-center md:justify-end">
            <Link 
              href="/Tickets"
              className="inline-flex items-center gap-3 px-6 py-3.5 bg-neutral-900/80 backdrop-blur-xs border border-white/10 hover:border-gold text-white text-xs md:text-sm font-semibold tracking-wider uppercase rounded-full transition-all duration-300 hover:shadow-[0_0_25px_rgba(215,38,56,0.45)] group pointer-events-auto"
              style={{ fontFamily: "'Syncopate', sans-serif" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-gold"></span>
              </span>
              <span>Book your tickets</span>
              <svg 
                className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-300" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
      
      {/* Feature 2 */}
      <div 
        id="feature-2" 
        className="relative z-10 h-screen w-full flex flex-col items-center justify-end pb-[180px] md:flex-row md:items-center md:justify-start md:pb-0 bg-cover bg-center bg-no-repeat pointer-events-auto"
        style={{ backgroundImage: "url('/imgs/dark-map-boring-rd.webp')" }}
      >
        {/* Top & Bottom Fade Gradients for smooth merging */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-linear-to-b from-void to-transparent z-0" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-t from-void to-transparent z-0" />

        <div className="relative z-10 w-full max-w-md md:max-w-2xl feature-content text-center px-6 md:text-left md:px-0 md:pl-24">
          <div style={{ fontFamily: "'Syncopate', sans-serif" }}>
            <BlurText 
              text="In the Heart of the City" 
              delay={200} 
              direction="bottom"
              className="mt-6 text-2xl sm:text-3xl md:text-5xl text-white londrina-shadow-regular mx-auto md:mr-auto max-w-lg justify-center md:justify-start" 
            />
          </div>
          <BlurText 
            text="Located in the heart of Patna — easily reachable    from every corner of the city.
G.V 𝘔𝘢𝘭𝘭, 𝘉𝘰𝘳𝘪𝘯𝘨 𝘙𝘰𝘢𝘥, 𝘗𝘢𝘵𝘯𝘢"
            delay={40}
            direction="bottom"
            className="mt-4 text-xs sm:text-sm md:text-xl arimo-700 text-text-secondary font-body mx-auto md:mr-auto max-w-lg justify-center md:justify-start"
          />
          <div className="mt-8 flex justify-center md:justify-start md:ml-16">
            <Link 
              href="/Reservations?where=homepagectr"
              className="inline-flex items-center gap-3 px-6 py-3.5 bg-neutral-900/80 backdrop-blur-xs border border-white/10 hover:border-[#D4AF37] text-white text-xs md:text-sm font-semibold tracking-wider uppercase rounded-full transition-all duration-300 hover:shadow-[0_0_25px_rgba(212,175,55,0.45)] group pointer-events-auto"
              style={{ fontFamily: "'Syncopate', sans-serif" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4AF37]"></span>
              </span>
              <span>Book your table / Parties </span>
              <svg 
                className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-300" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Feature 3 */}
      <div 
        id="feature-3" 
        className="relative z-10 h-screen w-full flex flex-col items-center justify-end pb-[180px] md:flex-row md:items-center md:justify-end md:pb-0 pointer-events-none"
      >
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 pointer-events-none z-0"
          style={{ backgroundImage: "url('/imgs/aes.svg')" }}
        />

        {/* Top & Bottom Fade Gradients for smooth merging */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-linear-to-b from-void to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-t from-void to-transparent z-10 pointer-events-none" />

        <div className="relative z-20 w-full max-w-md md:max-w-2xl feature-content text-center px-6 md:text-right md:px-0 md:pr-24 pointer-events-auto">
          <div>
            <BlurText 
              text="Patna's Finest Dining" 
              delay={200} 
              direction="bottom"
              className="text-2xl sm:text-3xl md:text-7xl text-white font-medium londrina-shadow-regular uppercase tracking-tighter m-0 mx-auto md:ml-auto justify-center md:justify-end" 
            />
          </div>
          <BlurText 
            text="Enjoy aesthetic all-day dining, great music, and a premium club vibe — all at affordable prices with unmatched comfort and ambiance."
            delay={40}
            direction="bottom"
            className="mt-4 text-xs sm:text-sm md:text-xl text-text-secondary arimo-700 mx-auto md:ml-auto max-w-lg justify-center md:justify-end"
          />
          <div className="mt-8 flex justify-center md:justify-end md:mr-10">
            <Link 
              href="/Order"
              className="inline-flex items-center gap-3 px-6 py-3.5 bg-neutral-900/80 backdrop-blur-xs border border-white/10 hover:border-white text-white text-xs md:text-sm font-semibold tracking-wider uppercase rounded-full transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,255,255,0.45)] group pointer-events-auto"
              style={{ fontFamily: "'Syncopate', sans-serif" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <span>start Ordering</span>
              <svg 
                className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-300" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Feature 4: Decision */}
      <div 
        id="feature-4" 
        className="relative z-10 h-screen w-full flex items-center justify-center pointer-events-none"
      >
        {/* <div className="absolute inset-0 z-0 pointer-events-auto">
          <GridScan
            sensitivity={0.55}
            lineThickness={1}
            linesColor="#2F293A"
            gridScale={0.1}
            scanColor="#FF9FFC"
            scanOpacity={0.4}
            enablePost
            bloomIntensity={0.6}
            chromaticAberration={0.002}
            noiseIntensity={0.01}
          />
        </div> */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <LightRays
            raysOrigin="bottom-center"
            raysColor="#ffffff"
            raysSpeed={1.5}
            lightSpread={0.8}
            rayLength={1.2}
            followMouse={true}
            mouseInfluence={1.0}
            noiseAmount={0.1}
            distortion={1.0}
          />
        </div>
        <div className="flex flex-col items-center gap-16 pointer-events-auto z-20">
          <BlurText 
            text="CHOOSE YOUR VIBE" 
            delay={100} 
            direction="bottom"
            className="text-xl sm:text-3xl md:text-5xl text-white font-medium arimo-700 ns-regular uppercase tracking-widest text-center px-4" 
          />
          <div className="flex flex-col items-center md:flex-row gap-12 md:gap-32">
            <Link 
              href="/Order"
              className="text-4xl sm:text-5xl md:text-7xl font-black text-white hover:text-gold-gradient hover:scale-110 transition-all duration-300 londrina-shadow-regular drop-shadow-xl cursor-pointer text-center"
              onMouseEnter={() => {
                window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 20 } }));
                // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: -250 } }));
              }}
              onMouseLeave={() => {
                window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 0.5 } }));
                // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: 0 } }));
              }}
            >
              DINE-IN
            </Link>
            <Link 
              href="/Tickets"
              className="text-4xl sm:text-5xl md:text-7xl font-black text-white hover:text-neon-gradient text-center hover:scale-110 transition-all londrina-shadow-regular duration-300 pixelify-sans-regular drop-shadow-xl cursor-pointer"
              onMouseEnter={() => {
                window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 20 } }));
                // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: 250 } }));
              }}
              onMouseLeave={() => {
                window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 0.5 } }));
                // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: 0 } }));
              }}
            >
              CLUB
            </Link>
          </div>
        </div>
        <div className="absolute bottom-8 left-0 w-full z-30 pointer-events-auto overflow-hidden text-white" style={{ height: isMobile ? '50px' : '80px' }}>
          <LogoLoop
            logos={foodLogos}
            speed={120}
            direction="left"
            logoHeight={isMobile ? 26 : 48}
            gap={isMobile ? 32 : 60}
            hoverSpeed={0}
            scaleOnHover
            fadeOut
            fadeOutColor="#000000"
          />
        </div>
      </div>
    </section>
  );
}
