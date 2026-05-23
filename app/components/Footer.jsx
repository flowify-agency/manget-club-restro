'use client';

import { motion } from 'framer-motion';
import { MoveUp } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="relative w-full bg-void text-white overflow-hidden pt-24 border-t border-white/5">
      {/* Background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[100vw] h-64 bg-gold-muted blur-[120px] pointer-events-none rounded-t-full opacity-50" />

      {/* Content Container (Full Width with safe gaps) */}
      <div className="w-full px-6 md:px-16 lg:px-24 relative z-10 flex flex-col justify-between min-h-[30vh]">
        
        {/* Top Architectural Grid Content */}
        <div className="grid grid-cols-2 md:grid-cols-12 border-y border-white/10 mb-12 md:mb-24 w-full gap-x-8">
          
          {/* Brand Info */}
          <div className="col-span-2 md:col-span-6 py-6 md:py-8 md:pr-8 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl md:text-5xl tracking-[0.2em] text-gold-gradient londrina-shadow-regular mb-4 md:mb-6">
                MAGNET
              </h3>
              <p className="text-text-primary text-xs md:text-xl font-light leading-relaxed max-w-xs md:max-w-md">
                Premium dining by day.<br />
                The best party in town by night.
              </p>
            </div>
            <div className="mt-6 md:mt-12">
              <p className="text-text-muted text-[10px] md:text-sm tracking-[0.2em] uppercase leading-relaxed md:leading-loose">
                Ground Floor, G V Mall<br />
                Boring Rd, Patna, Bihar 800001
              </p>
              <p className="text-text-primary text-[10px] md:text-sm tracking-[0.1em] mt-2">
                Phone: +91 92412 21332
              </p>
            </div>
          </div>

          {/* Links Grid */}
          <div className="col-span-1 md:col-span-3 py-6 md:py-16 md:border-l md:border-white/10 md:px-12 flex flex-col">
            <h4 className="text-[10px] md:text-xs uppercase tracking-[0.4em] text-text-muted mb-4 md:mb-10 border-b border-white/10 pb-2 md:pb-4 inline-block w-full">
              Explore
            </h4>
            <nav className="flex flex-col gap-3 md:gap-6">
              <a href="/#dining" className="text-[10px] md:text-base tracking-[0.1em] uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Fine Dining Menu
              </a>
              <a href="/#club" className="text-[10px] md:text-base tracking-[0.1em] uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Nightclub Events Patna
              </a>
              <a href="/#events" className="text-[10px] md:text-base tracking-[0.1em] uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Private Parties
              </a>
              <a href="/Order" className="text-[10px] md:text-base tracking-widest uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Order Food Online
              </a>
              <a href="/Blog" className="text-[10px] md:text-base tracking-widest uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                The Magnet Blog
              </a>
            </nav>
          </div>
          
          <div className="col-span-1 md:col-span-3 py-6 md:py-16 md:border-l md:border-white/10 md:px-12 flex flex-col">
            <h4 className="text-[10px] md:text-xs uppercase tracking-[0.4em] text-text-muted mb-4 md:mb-10 border-b border-white/10 pb-2 md:pb-4 inline-block w-full">
              Connect
            </h4>
            <nav className="flex flex-col gap-3 md:gap-6">
              <a href="https://instagram.com" className="text-[10px] md:text-base tracking-[0.1em] uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Instagram
              </a>
              <a href="/Reservations" className="text-[10px] md:text-base tracking-[0.1em] uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Book Table Patna
              </a>
              <a href="/Contact" className="text-[10px] md:text-base tracking-widest uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Contact & Map
              </a>
              <a href="/FAQ" className="text-[10px] md:text-base tracking-widest uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                FAQ
              </a>
              <a href="https://zomato.com" target="_blank" rel="noopener noreferrer" className="text-[10px] md:text-base tracking-widest uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Zomato
              </a>
              <a href="https://swiggy.com" target="_blank" rel="noopener noreferrer" className="text-[10px] md:text-base tracking-[0.1em] uppercase text-text-secondary hover:text-white hover:translate-x-2 transition-all duration-300 w-fit flex items-center gap-2 group">
                <span className="w-0 h-px bg-gold transition-all duration-300 group-hover:w-4"></span>
                Swiggy
              </a>
            </nav>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center border-t border-white/10 pt-6 pb-6 gap-4">
          <p className="text-text-muted text-[9px] md:text-xs tracking-widest uppercase">
            © {new Date().getFullYear()} Magnet Club & Restro.
          </p>
          
          <button 
            onClick={scrollToTop}
            className="flex items-center gap-2 text-[9px] md:text-xs tracking-widest uppercase text-text-muted hover:text-white transition-colors group"
          >
            <span>Back to Top</span>
            <MoveUp size={12} className="group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Massive Text Background / Foreground (With Gap) */}
      <div className="relative w-full px-8 md:px-16 lg:px-24 flex justify-center items-end select-none overflow-hidden h-[12vw] md:h-[15vw] mt-auto">
         {/* Base Text */}
         <h1 className="londrina-shadow-regular text-[16vw] leading-[0.75] text-white/5 absolute bottom-0 text-center w-full">
           MAGNET
         </h1>
         {/* Glowing Gradient Text */}
         <h1 className="londrina-shadow-regular text-[16vw] leading-[0.75] text-gold-gradient absolute bottom-0 opacity-90 mix-blend-screen text-center w-full"
             style={{ 
               WebkitMaskImage: 'linear-gradient(to top, transparent 5%, black 90%)', 
               maskImage: 'linear-gradient(to top, transparent 5%, black 90%)' 
             }}>
           MAGNET
         </h1>
      </div>
    </footer>
  );
}
