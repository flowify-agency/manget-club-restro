"use client";

import Link from "next/link";
import { 
  ArrowLeft, 
  CalendarRange, 
  Ticket, 
  UtensilsCrossed 
} from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#07070b] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* HUD Header */}
      <div className="text-center mb-6 z-10 select-none">
        <p className="text-[10px] font-black tracking-[0.25em] text-red-500 uppercase leading-none mb-1">
          SECURE PROTOCOL INTERCEPT
        </p>
        <h1 className="text-zinc-300 text-lg font-black uppercase tracking-wider leading-none">
          Sector Coordinates Corrupted
        </h1>
      </div>

      {/* Glitch 404 Visual Canvas Container */}
      <div className="relative w-full max-w-[900px] aspect-[1248/620] rounded-3xl overflow-hidden border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.8)] z-10">
        
        {/* Style Tag injection for custom glitch animations */}
        <style dangerouslySetInnerHTML={{ __html: `
          .glitch-canvas {
            position: relative;
            background-image: url(https://imgur.com/eHVyWTM.jpg);
            background-size: cover;
            background-position: center;
            width: 100%;
            height: 100%;
            overflow: hidden;
            cursor: pointer;
          }

          .t404 {
            position: absolute;
            width: 29.16%;
            height: 23.54%;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-image: url(https://imgur.com/KPZo9YX.png);
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center;
            z-index: 10;
          }

          .obj {
            width: 16.34%;
            height: 33.7%;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            animation: animation-404 6s infinite ease-in-out;
            z-index: 5;
          }

          .obj img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          @keyframes animation-404 {
            0%, 100% {
              transform: translate(-50%, -50%) rotate(0);
            }
            50% {
              transform: translate(-53%, -42%) rotate(-5deg);
            }
          }

          .waves {
            position: absolute;
            width: 100%;
            height: 100%;
            background-image: url(https://imgur.com/eHVyWTM.jpg);
            background-size: cover;
            background-position: center;
            filter: url("#glitch");
            z-index: 1;
          }

          svg {
            position: absolute;
            width: 0;
            height: 0;
          }
        `}} />

        {/* Glitch Canvas Block */}
        <div className="glitch-canvas">
          <div className="waves"></div>
          <div className="obj">
            <img src="https://imgur.com/w0Yb4MX.png" alt="Floating object" />
          </div>
          <div className="t404"></div>

          {/* SVG Glitch Displacement Filter */}
          <svg xmlns="http://www.w3.org/2000/svg" version="1.1">
            <defs>
              <filter id="glitch">
                <feTurbulence type="fractalNoise" baseFrequency="0.01 0.03" numOctaves="1" result="warp" id="turb"/>
                <feColorMatrix in="warp" result="huedturb" type="hueRotate" values="90">
                  <animate attributeType="XML" attributeName="values" values="0;180;360" dur="3s" repeatCount="indefinite"/>
                </feColorMatrix>
                <feDisplacementMap xChannelSelector="R" yChannelSelector="G" scale="50" in="SourceGraphic" in2="huedturb"/>
              </filter>
            </defs>
          </svg>
        </div>
      </div>

      {/* Dashboard Navigation Controls */}
      <div className="w-full max-w-[900px] grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 z-10">
        <Link
          href="/Reservations"
          className="flex items-center justify-center gap-2 p-3.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] active:scale-[0.98] text-white rounded-2xl text-[11px] font-bold uppercase tracking-wider transition-all"
        >
          <CalendarRange size={14} className="text-red-500" />
          <span>Book Table</span>
        </Link>

        <Link
          href="/Tickets"
          className="flex items-center justify-center gap-2 p-3.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] active:scale-[0.98] text-white rounded-2xl text-[11px] font-bold uppercase tracking-wider transition-all"
        >
          <Ticket size={14} className="text-red-500" />
          <span>Buy Tickets</span>
        </Link>

        <Link
          href="/Order"
          className="flex items-center justify-center gap-2 p-3.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] active:scale-[0.98] text-white rounded-2xl text-[11px] font-bold uppercase tracking-wider transition-all"
        >
          <UtensilsCrossed size={14} className="text-red-500" />
          <span>Order Food</span>
        </Link>

        <Link
          href="/"
          className="flex items-center justify-center gap-2 p-3.5 bg-red-600 hover:bg-red-700 hover:scale-[1.02] active:scale-[0.98] text-white rounded-2xl text-[11px] font-bold uppercase tracking-wider transition-all"
        >
          <ArrowLeft size={14} />
          <span>Return Home</span>
        </Link>
      </div>

      {/* Signature */}
      <p className="text-[9px] text-zinc-650 font-bold uppercase tracking-[0.2em] mt-8 select-none z-10">
        SYSTEM LEVEL SECURE CONSOLE · MAGNETCLUBANDRESTRO.COM
      </p>
    </div>
  );
}
