'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

const featuredDishes = [
  {
    name: 'Egg Biryani',
    category: 'Biryani',
    price: 249,
    isVeg: false,
    image: '/item-img/Egg Biryani.png',
    description: 'Fragrant basmati rice layered with boiled eggs, caramelized onions, and premium spices.',
  },
  {
    name: 'Leg Biryani',
    category: 'Biryani',
    price: 299,
    isVeg: false,
    image: '/item-img/Leg Biryani.png',
    description: 'Tender chicken leg quarters slow-cooked in a rich blend of traditional spices and basmati rice.',
  },
  {
    name: 'Mood Light Spl Non-veg Biryani',
    category: 'Biryani',
    price: 359,
    isVeg: false,
    image: '/item-img/Mood Light Spl Non-veg Biryani.png',
    description: 'Our signature rich non-veg biryani layered with chicken, mutton, and special spice blends.',
  },
  {
    name: 'Mood Light Spl Veg Biryani',
    category: 'Biryani',
    price: 329,
    isVeg: true,
    image: '/item-img/Mood Light Spl Veg Biryani.png',
    description: 'A special veg biryani loaded with fresh cottage cheese, vegetables, saffron, and aromatic herbs.',
  },
  {
    name: 'Mutton Biryani',
    category: 'Biryani',
    price: 349,
    isVeg: false,
    description: 'Classic slow-cooked mutton layers with rich spices, cooked in clay pots for maximum flavor.',
  }
];

export default function FeaturedDishesSection() {
  const menuUrl = "/Order/in/m/1?mode=seeonly&where=homepagectr";

  return (
    <section className="relative px-6 py-24 md:px-16 lg:px-24 bg-void border-t border-white/5 overflow-hidden">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-gold/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-neon/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-2 text-center sm:text-left">
          <div className="flex flex-col items-center sm:items-start">
         
            <h2 className="text-3xl md:text-4xl londrina-shadow-regular text-text-primary tracking-wide uppercase font-black">
            Explore Our Menu
            </h2>
          </div>
          <Link href={menuUrl} className="group flex items-center justify-center gap-2 text-[10px] font-semibold tracking-wider text-text-secondary hover:text-white uppercase transition-colors" style={{ fontFamily: "'Syncopate', sans-serif" }}>
            View Full Menu
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="relative flex flex-col gap-4">
          {featuredDishes.map((dish, i) => {
            const isFifth = i === 4;
            return (
              <motion.div
                key={dish.name || dish._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="w-full"
              >
                <Link href={menuUrl} className="block w-full">
                  <div 
                    className={`relative p-3.5 sm:p-4 rounded-3xl transition-all duration-300 flex items-stretch gap-4 w-full cursor-pointer group ${
                      isFifth 
                        ? 'border border-dashed border-white/10 hover:border-gold/40' 
                        : 'bg-void-surface/40 border border-white/5 hover:border-gold/20 hover:bg-void-surface/65 active:scale-[0.99]'
                    }`}
                  >
                    {/* Left: Food Image */}
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-void-card border border-white/5 shrink-0 relative flex items-center justify-center">
                      {dish.image || dish.imageUrl ? (
                        <img 
                          src={dish.image || dish.imageUrl} 
                          alt={dish.name} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <span className="text-[8px] font-black tracking-widest text-text-muted uppercase">No Image</span>
                      )}
                    </div>

                    {/* Center: Info Content */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-1 text-left">
                      <div>
                        {/* Veg/Non-Veg Tag */}
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className={`w-3 h-3 border flex items-center justify-center shrink-0 rounded-[3px] ${
                            dish.isVeg 
                              ? 'border-emerald-500/30 bg-emerald-500/5' 
                              : 'border-red-500/30 bg-red-500/5'
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${
                              dish.isVeg ? 'bg-emerald-500' : 'bg-red-500'
                            }`} />
                          </span>
                          <span className={`text-[7.5px] font-bold uppercase tracking-wider ${
                            dish.isVeg ? 'text-emerald-500' : 'text-red-500'
                          }`}>
                            {dish.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                        </div>
                        <h3 className="text-xs sm:text-sm font-heading font-extrabold text-text-primary uppercase tracking-wide leading-snug">
                          {dish.name}
                        </h3>
                        <p className="text-[10px] sm:text-xs text-text-secondary leading-relaxed line-clamp-1 mt-1 hidden sm:block">
                          {dish.description}
                        </p>
                      </div>
                      <div className="text-xs sm:text-sm font-heading font-black text-gold mt-1">
                        ₹{dish.price}
                      </div>
                    </div>

                    {/* Right: Quick Action Arrow */}
                    <div className="shrink-0 flex items-center justify-center pl-2">
                      <span className="text-text-muted group-hover:text-gold transition-colors text-sm sm:text-base">→</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}

          {/* Gradual blur overlay starting from bottom half of 4th item to 5th item */}
          <div className="absolute bottom-0 left-0 right-0 h-[200px] bg-void/10 backdrop-blur-xs z-10 pointer-events-none rounded-b-3xl" style={{ maskImage: 'linear-gradient(to bottom, transparent, black 40%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 40%)' }} />
          
          {/* Gradient fade overlay */}
          <div className="absolute bottom-0 left-0 right-0 h-[220px] bg-linear-to-b from-transparent via-void/50 to-void/98 z-10 pointer-events-none rounded-b-3xl" />

          {/* Centered 'See More' Button over 5th item */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
            <Link href={menuUrl}>
              <span className="inline-block px-6 py-3 rounded-full text-[10px] text-gold hover:text-white font-bold tracking-widest uppercase bg-void/95 shadow-[0_0_15px_rgba(215,38,56,0.3)] hover:border-gold hover:shadow-[0_0_20px_rgba(215,38,56,0.5)] transition-all duration-300 active:scale-95 cursor-pointer" style={{ fontFamily: "'Syncopate', sans-serif" }}>
                See More
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
