'use client';

import { motion } from 'framer-motion';
import { FaInstagram, FaPlay, FaEye } from 'react-icons/fa6';

const REELS_DATA = [
  {
    url: 'https://www.instagram.com/reel/DYFOabCx7Yg/',
    video: '/videos/hmoe/love_anniversary.mp4',
    title: "Patna's Elite Dining Vibe",
    views: '12.4K Views',
    glowColor: 'hover:shadow-[0_0_30px_rgba(215,38,56,0.35)] hover:border-gold/50',
    playBg: 'bg-gold',
  },
  {
    url: 'https://www.instagram.com/reel/DTcdELiDjcn/',
    video: '/videos/hmoe/dj_night.mp4',
    title: "Patna's Biggest Weekend Night",
    views: '18.2K Views',
    glowColor: 'hover:shadow-[0_0_30px_rgba(238,42,123,0.35)] hover:border-[#ee2a7b]/50',
    playBg: 'bg-[#ee2a7b]',
  },
  {
    url: 'https://www.instagram.com/reel/DYj8EpqTsCk/',
    video: '/videos/hmoe/banquet_hall.mp4',
    title: "We hope to host your Function / Event with us",
    views: '15.6K Views',
    glowColor: 'hover:shadow-[0_0_30px_rgba(155,89,240,0.35)] hover:border-neon/50',
    playBg: 'bg-neon',
  },
  {
    url: '/pvt_space',
    video: "/n0-data.mp4",
    title: "We hope it's going to be your event playing here in future",
    views: null,
    glowColor: 'hover:shadow-[0_0_30px_rgba(251,191,36,0.35)] hover:border-gold/50',
    playBg: 'bg-gold',
  },
];

export default function AmbianceGallery() {
  return (
    <section className="relative px-6 py-24 md:px-16 lg:px-24 bg-[#080808] border-t border-white/5 overflow-hidden">
      {/* Instagram gradient glow background */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[160px] opacity-15 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(238,42,123,0.3) 0%, rgba(98,40,215,0.2) 50%, transparent 100%)'
        }}
      />
      
      <div className="max-w-4xl mx-auto relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center"
        >
          {/* Instagram Icon with Pulsing Effect */}
          <div className="relative mb-6 group cursor-pointer">
            <div 
              className="absolute inset-0 rounded-3xl blur-md opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500" 
           
            />
            <div className="relative flex items-center justify-center w-16 h-16 rounded-3xl bg-neutral-900 border border-white/10 text-white transition-transform duration-500 group-hover:scale-105">
              <FaInstagram size={32} className="text-white group-hover:text-[#ee2a7b] transition-colors duration-300" />
            </div>
          </div>

          <h2 className="text-[24px] md:text-6xl londrina-shadow-regular text-text-primary tracking-wide uppercase font-black leading-tight">
            SEE OUR <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #f9ce34 0%, #ee2a7b 50%, #6228d7 100%)' }}>INSTAGRAM</span>
          </h2>
          
          <p className="text-[12px] text-text-secondary max-w-lg mx-auto mt-2 font-light leading-relaxed">
            Follow us on Instagram for daily updates, behind-the-scenes vibes, special events, and the latest additions to our menu.
          </p>

          <div className="mt-10">
            <a 
              href="https://www.instagram.com/magnet__club__restro/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4  text-white text-xs md:text-sm font-semibold tracking-widest uppercase rounded-full transition-all duration-500 hover:shadow-[0_0_35px_rgba(238,42,123,0.5)] group transform hover:-translate-y-0.5"
              style={{ 
                fontFamily: "'Syncopate', sans-serif",
                background: 'linear-gradient(135deg, #ee2a7b 0%, #6228d7 100%)'
              }}
            >
              <span className='font-extrabold text-[11px] tracking-wider'>Follow Magnet Club & Restro</span>
              <svg 
                className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-300" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.5" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </a>
          </div>
        </motion.div>
      </div>

      {/* Reels Grid Container */}
      <div className="max-w-4xl mx-auto mt-20 relative z-10 px-2 sm:px-4">
        <div className="flex flex-wrap gap-4 sm:gap-10 justify-center">
          {REELS_DATA.map((reel, index) => {
            const isExternal = reel.url.startsWith('http');
            return (
              <motion.a 
                key={index} 
                href={reel.url}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className={`w-[calc(50%-8px)] sm:w-[340px] aspect-9/16 rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 ${reel.glowColor} transition-all duration-500 bg-neutral-950 flex flex-col justify-end p-3 sm:p-6 relative group cursor-pointer`}
              >
                {reel.video ? (
                  <>
                    {/* Thumbnail Video */}
                    <video 
                      src={reel.video} 
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.75] group-hover:brightness-[0.85]"
                    />

                    {/* Glowing Outline and Overlay gradient */}
                    <div className="absolute inset-0 bg-linear-to-t from-black via-black/30 to-transparent opacity-90 transition-opacity duration-300 pointer-events-none" />
                    
                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className={`w-10 h-10 sm:w-16 sm:h-16 rounded-full flex items-center justify-center ${reel.playBg} text-white shadow-lg opacity-85 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500`}>
                        <FaPlay className="w-3 h-3 sm:w-5 sm:h-5 translate-x-px sm:translate-x-[2px]" />
                      </div>
                    </div>

                    {/* Social Tag & View Count */}
                    <div className="absolute top-2 left-2 right-2 sm:top-6 sm:left-6 sm:right-6 flex justify-between items-center z-10">
                      <div className="flex items-center gap-1 sm:gap-2 px-1.5 py-0.5 sm:px-3 sm:py-1.5 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-white text-[8px] sm:text-[10px] font-bold uppercase tracking-wider">
                        <FaInstagram className="text-[#ee2a7b]" />
                        <span>Reel</span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 px-1.5 py-0.5 sm:px-3 sm:py-1.5 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-white text-[8px] sm:text-[10px]">
                        <FaEye className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-white/60" />
                        <span>{reel.views}</span>
                      </div>
                    </div>

                    {/* Text Content */}
                    <div className="relative z-10 text-left">
                      <h3 className="text-[10px] sm:text-xl font-heading font-black text-text-primary tracking-wide leading-tight group-hover:text-white uppercase transition-colors">
                        {reel.title}
                      </h3>
                      <p className="text-[8px] sm:text-xs text-text-secondary mt-1 sm:mt-2 group-hover:text-text-primary transition-colors">
                        Watch on Instagram →
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Placeholder Background & Pattern */}
                    <div className="absolute inset-0 bg-linear-to-b from-neutral-900/50 via-neutral-950 to-neutral-950 pointer-events-none" />
                    <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#fff_1px,transparent_1px)] bg-size-[16px_16px] pointer-events-none" />
                    
                    {/* Dashed outer border effect inside card */}
                    <div className="absolute inset-3 sm:inset-5 rounded-xl sm:rounded-2xl border border-dashed border-white/10 group-hover:border-gold/30 transition-colors duration-500 pointer-events-none" />

                    {/* Glowing golden circle at center */}
                    <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
                      <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-full border border-dashed border-gold/30 flex items-center justify-center bg-neutral-900/60 group-hover:scale-110 transition-transform duration-500 relative">
                        <div className="absolute inset-0 rounded-full bg-gold/5 blur-md group-hover:bg-gold/10 transition-colors" />
                        <svg className="w-5 h-5 sm:w-8 sm:h-8 text-gold/70 group-hover:text-gold transition-colors duration-500" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                      </div>
                    </div>

                    {/* Tag top right/left */}
                    <div className="absolute top-2 left-2 right-2 sm:top-6 sm:left-6 sm:right-6 flex justify-between items-center z-10">
                      <div className="flex items-center gap-1 sm:gap-2 px-1.5 py-0.5 sm:px-3 sm:py-1.5 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-white text-[8px] sm:text-[10px] font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                        <span>Your Event</span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 px-1.5 py-0.5 sm:px-3 sm:py-1.5 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-white text-[8px] sm:text-[10px] font-semibold uppercase tracking-wide">
                        <span>Upcoming</span>
                      </div>
                    </div>

                    {/* Text Content */}
                    <div className="relative z-10 text-left w-full">
                      <h3 className="text-[10px] sm:text-xl font-heading font-black text-text-primary tracking-wide leading-tight group-hover:text-white uppercase transition-colors">
                        {reel.title}
                      </h3>
                      <p className="text-[8px] sm:text-xs text-gold/80 mt-1 sm:mt-2 group-hover:text-gold transition-colors font-semibold">
                        Book Private Space →
                      </p>
                    </div>
                  </>
                )}
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
