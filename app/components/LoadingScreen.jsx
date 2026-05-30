'use client';

import { useState, useEffect } from 'react';

// Odometer Number Component with faded top/bottom overlays to blend the digits
export function OdometerNumber({ value, className = "" }) {
  const digits = value.toString().split('');

  return (
    <div className={`inline-flex relative h-5 overflow-hidden select-none bg-transparent ${className}`}>
      {digits.map((digit, idx) => {
        const isDigit = !isNaN(parseInt(digit));
        if (!isDigit) {
          return (
            <span key={idx} className="h-5 leading-5 text-center block px-0.5 select-none font-bold">
              {digit}
            </span>
          );
        }
        return (
          <div key={idx} className="relative h-5 w-2.5 overflow-hidden">
            <div
              className="flex flex-col transition-transform duration-500 ease-out"
              style={{
                transform: `translateY(-${parseInt(digit) * 20}px)`
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <span key={num} className="h-5 leading-5 text-center block font-bold font-mono">
                  {num}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function LoadingScreen({ onLoadingComplete }) {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);

  const totalDuration = 3000;
  const fadeOutTime = 2600;

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const nextProgress = Math.min(100, (elapsed / fadeOutTime) * 100);
      setProgress(nextProgress);
      
      if (elapsed >= fadeOutTime) {
        setFadeOut(true);
      }
      
      if (elapsed >= totalDuration) {
        clearInterval(interval);
        setShowSplash(false);
        onLoadingComplete?.();
      }
    }, 30);

    return () => clearInterval(interval);
  }, [onLoadingComplete]);

  if (!showSplash) return null;

  return (
    <div 
      className={`fixed inset-0 z-[9999] w-full h-full overflow-hidden ${
        fadeOut ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Left Curtain Panel */}
      <div 
        className={`absolute left-0 top-0 bottom-0 w-1/2 bg-[#050505] border-r border-white/5 transition-transform duration-700 ease-in-out ${
          fadeOut ? '-translate-x-full' : 'translate-x-0'
        }`}
      />
      
      {/* Right Curtain Panel */}
      <div 
        className={`absolute right-0 top-0 bottom-0 w-1/2 bg-[#050505] border-l border-white/5 transition-transform duration-700 ease-in-out ${
          fadeOut ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Center Content */}
      <div 
        className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-500 ease-in-out ${
          fadeOut ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <div className="flex flex-col items-center gap-6">
    
          {/* Name/Branding */}
          <div className="text-center mt-2">
            <h2 className="text-xl sm:text-2xl font-bold tracking-[0.3em] text-[#F5F0E8] uppercase" style={{ fontFamily: 'var(--font-heading)' }}>
              MAGNET
            </h2>
            <p className="text-[9px] tracking-[0.4em] text-[#9A9590] uppercase mt-1">
              Club & Restro
            </p>
          </div>
          
          {/* Minimalist Progress Track */}
          <div className="w-32 h-[2px] bg-white/10 rounded-full relative overflow-hidden mt-2">
            {/* Animated Progress Bar */}
            <div 
              className="absolute left-0 top-0 bottom-0 bg-[#D72638] transition-all duration-100 ease-out shadow-[0_0_8px_#D72638]"
              style={{ width: `${progress}%` }}
            />
          </div>
       
        </div>

        {/* Odometer counter at the bottom-right corner */}
        <div className="absolute bottom-8 right-8 flex items-center gap-1.5  backdrop-blur-md  px-2.5 py-1">
        
          <OdometerNumber 
            value={Math.round(progress)} 
            className="text-[11px] text-[#F5F0E8] font-bold"
          />
          <span className="text-[11px] text-[#F5F0E8] font-bold select-none">%</span>
        </div>
      </div>
    </div>
  );
}
