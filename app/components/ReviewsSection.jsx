'use client';

import { motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';

export default function ReviewsSection() {
  return (
    <section className="relative px-6 py-24 md:px-16 lg:px-24 bg-void border-t border-white/5 overflow-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 text-center">
       
        <h2 className="text-4xl md:text-5xl londrina-shadow-regular text-text-primary tracking-wide uppercase font-black mb-6">
          WHAT THEY <span className="text-gold-gradient">SAY</span>
        </h2>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center w-full"
        >
          {/* Main launch status text */}
          <p className="text-sm md:text-base text-text-secondary max-w-xl mx-auto mb-6 font-light leading-relaxed">
            We just launched! We're going to add reviews as we collect them, or you can visit and leave one so we can record and show it here (come in good clothes!).
          </p>
          
          <div className="w-12 h-px bg-white/10 my-4" />
          
          {/* Google Maps reviews highlight */}
          <p className="text-sm md:text-lg text-text-primary max-w-lg mx-auto font-medium mt-2 leading-relaxed font-heading uppercase tracking-wide mb-2">
            You haven't reviewed us yet, but our loved customers did on Google Maps with over 100+ reviews!
          </p>

          {/* Hardcoded Google Review Widget Box */}
          <a 
            href="https://maps.app.goo.gl/Tv24fVLFUcpxnQ5Z8"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full max-w-[310px] mx-auto mt-4 transition-all duration-300 hover:scale-[1.02] group"
          >
            <div className="w-full rounded-xl border border-white/5 bg-[#121212] p-3 flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500 hover:border-gold/30 hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]">
              {/* Subtle gold glow on hover */}
              <div className="absolute inset-0 bg-gold/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              
              {/* Inner bordered box matching the widget outline */}
              <div className="border border-white/10 rounded-lg p-3 flex items-center gap-3.5 bg-black/20 w-full">
                {/* Chat bubble Google Icon */}
                <div className="relative flex-shrink-0">
                  <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-md relative">
                    {/* Google Map Icon Image */}
                    <img 
                      src="/imgs/google-map-icon.png" 
                      alt="Google Reviews" 
                      className="w-7 h-7 object-contain"
                    />
                    {/* Chat bubble tail pointing right */}
                    <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[5px] border-l-white" />
                  </div>
                </div>

                {/* Text & Ratings Info */}
                <div className="text-left flex flex-col justify-center">
                  <span className="text-white text-xs sm:text-sm font-semibold tracking-wide leading-tight">
                    Google Reviews
                  </span>
                  
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-white text-lg sm:text-xl font-bold leading-none font-heading">
                      4.9
                    </span>
                    <div className="flex text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <svg key={i} className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                        </svg>
                      ))}
                    </div>
                  </div>

                  <span className="text-[10px] text-text-muted mt-0.5 font-medium leading-none">
                    Based on 109 reviews
                  </span>
                </div>
              </div>
              
              {/* Decorative gold footer border */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1.5px] bg-gold group-hover:w-full transition-all duration-500" />
            </div>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
