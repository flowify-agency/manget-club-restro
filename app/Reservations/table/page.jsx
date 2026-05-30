'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Sparkles, 
  User, 
  Phone, 
  Check, 
  ArrowRight, 
  Utensils,
  Flame,
  Music,
  MapPin,
  MessageCircle,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import BorderGlow from '../../components/BorderGlow';
import './table.css';

export default function TableBookingPage() {
  const router = useRouter();
  const bookNowRef = useRef(null);

  // Gallery Asset Indexes
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  // Modal & Progressive Step States
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(1); // 1 = Date, 2 = Time Slot & Guests, 3 = Table, 4 = Details Form
  const [guestsCount, setGuestsCount] = useState(2);

  const defaultTables = [
    { tableNumber: 'Table 01', seatingCapacity: 2, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 02', seatingCapacity: 2, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 03', seatingCapacity: 4, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 04', seatingCapacity: 4, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 05', seatingCapacity: 6, zoneName: 'VIP Lounge' },
    { tableNumber: 'Table 06', seatingCapacity: 8, zoneName: 'VIP Lounge' },
    { tableNumber: 'Table 07', seatingCapacity: 2, zoneName: 'Premium Terrace' },
    { tableNumber: 'Table 08', seatingCapacity: 4, zoneName: 'Premium Terrace' },
    { tableNumber: 'Table 09', seatingCapacity: 6, zoneName: 'Premium Terrace' },
    { tableNumber: 'Table 10', seatingCapacity: 10, zoneName: 'VIP Lounge' },
  ];

  // Dynamic Calendar States
  const [monthDays, setMonthDays] = useState([]);
  const [firstDayOfWeek, setFirstDayOfWeek] = useState(0);

  // User Selection States
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('6:00 PM - 8:00 PM');
  const [startHour, setStartHour] = useState('6:00 PM');
  const [endHour, setEndHour] = useState('8:00 PM');

  // Dynamic selectedTimeSlot synchronization
  useEffect(() => {
    if (startHour && endHour) {
      setSelectedTimeSlot(`${startHour} - ${endHour}`);
    } else if (startHour) {
      setSelectedTimeSlot(startHour);
    }
  }, [startHour, endHour]);

  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedZone, setSelectedZone] = useState('Main Dining Room');
  const [specialRequests, setSpecialRequests] = useState('');
  const [viewMode, setViewMode] = useState('floorplan'); // 'floorplan' or 'cards'
  const [hoveredTable, setHoveredTable] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Customer Input details
  const [bookingForm, setBookingForm] = useState({
    name: '',
    phone: '',
  });

  // DB Registries

  const [dbTables, setDbTables] = useState([]);
  const [existingReservations, setExistingReservations] = useState([]);

  // Loaders / Errors
  const [loadingDb, setLoadingDb] = useState(true);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [paying, setPaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const galleryImages = [
    '/imgs/OrbitImages/1.jpeg',
    '/imgs/OrbitImages/2.jpeg',
    '/imgs/OrbitImages/3.jpeg',
    '/imgs/OrbitImages/4.jpeg',
    '/imgs/OrbitImages/5.jpeg',
    '/imgs/OrbitImages/6.jpeg',
    '/imgs/OrbitImages/7.jpeg',
    '/imgs/OrbitImages/8.jpeg',
  ];

  const hourlySlots = [
    '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM',
    '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM'
  ];

  const handleHourClick = (hour) => {
    if (!startHour || (startHour && endHour)) {
      setStartHour(hour);
      setEndHour(null);
    } else {
      const startIndex = hourlySlots.indexOf(startHour);
      const endIndex = hourlySlots.indexOf(hour);
      
      if (endIndex > startIndex) {
        setEndHour(hour);
      } else {
        setStartHour(hour);
        setEndHour(null);
      }
    }
  };

  const getHourClass = (hour) => {
    if (hour === startHour && !endHour) {
      return 'bg-gradient-to-r from-red-600 to-[#FF4B60] border-transparent text-white font-extrabold shadow-[0_0_15px_rgba(255,75,96,0.4)] animate-pulse scale-[1.05]';
    }
    if (hour === startHour) {
      return 'bg-gradient-to-r from-red-600 to-[#FF4B60] border-transparent text-white font-extrabold shadow-[0_0_15px_rgba(255,75,96,0.3)] scale-[1.02]';
    }
    if (hour === endHour) {
      return 'bg-white border-white text-[#030303] font-extrabold shadow-[0_0_15px_rgba(255,255,255,0.3)] scale-[1.02]';
    }
    
    if (startHour && endHour) {
      const startIndex = hourlySlots.indexOf(startHour);
      const endIndex = hourlySlots.indexOf(endHour);
      const index = hourlySlots.indexOf(hour);
      if (index > startIndex && index < endIndex) {
        return 'bg-[#FF4B60]/20 border border-[#FF4B60]/40 text-white font-bold shadow-[inset_0_0_8px_rgba(255,75,96,0.15)]';
      }
    }
    
    return 'bg-white/[0.02] border-white/5 text-[#c2c2cb] hover:bg-white/[0.05] hover:border-white/15';
  };

  // Map zone names into ultra-premium formatted text without emojis or student-like tags
  const formatZoneName = (name) => {
    if (!name) return 'MAIN DINING AREA';
    const lower = name.toLowerCase();
    if (lower.includes('vip')) return 'VIP LOUNGE';
    if (lower.includes('dine') || lower.includes('dining')) return 'MAIN DINING ROOM';
    if (lower.includes('roof') || lower.includes('sky')) return 'ROOFTOP SKY LAWNS';
    if (lower.includes('smok') || lower.includes('garden')) return 'PREMIUM TERRACE';
    return name.toUpperCase();
  };

  const getTableThemedName = (tableNumber) => {
    const themes = {
      'Table 01': { name: 'Jazz Corner Duet', bio: 'Perfect for couples wanting front-row views of live piano.' },
      'Table 02': { name: 'Piano Side Banquet', bio: 'Cozy seating with an optimal angle to watch the keys.' },
      'Table 03': { name: 'VIP Stage Leather Suite', bio: 'Premium front-row booth with immersive stage sound.' },
      'Table 04': { name: 'Bar-Side Mixology Lounge', bio: 'Vibrant table steps away from our master cocktail station.' },
      'Table 05': { name: 'Velvet Rose Booth', bio: 'Lush velvet semi-private suite under soft amber lights.' },
      'Table 06': { name: 'Grand Cellar Table', bio: 'Spacious boutique seating nestled among vintage wines.' },
      'Table 07': { name: 'Fountain Garden Cove', bio: 'Romantic patio table surrounded by lush botanical ivy.' },
      'Table 08': { name: 'Terrace Sky Canopy', bio: 'Enjoy cool evening drafts under warm glowing fairy lights.' },
      'Table 09': { name: 'Starry Horizon Deck', bio: 'Premium deck dining with an elegant view of the sky.' },
      'Table 10': { name: 'Imperial Royal Oval', bio: 'Our grandest VIP banquet table for large, exclusive celebrations.' },
    };

    return themes[tableNumber] || { name: `${tableNumber} Suite`, bio: 'Exquisite seating styled for premium dining comfort.' };
  };

  const renderDinerTopDown = (seatIndex, tableNum) => {
    // Generate organic distinct top-down vector diners
    const seed = (tableNum.charCodeAt(tableNum.length - 1) + seatIndex) % 4;
    
    if (seed === 0) {
      // Modern Blonde Bun with Indigo Shirt
      return (
        <svg className="w-full h-full animate-fade-in" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" fill="rgba(255, 255, 255, 0.05)" />
          {/* Shoulders */}
          <path d="M6 31 C10 24, 30 24, 34 31 C28 35, 12 35, 6 31 Z" fill="#312e81" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="0.5" />
          {/* Head & Skin */}
          <circle cx="20" cy="18" r="7" fill="#fcd34d" />
          {/* Blonde Hair bun */}
          <circle cx="20" cy="17" r="6" fill="#fbbf24" />
          <circle cx="20" cy="11" r="3" fill="#fbbf24" />
          {/* Holding wine glass */}
          <circle cx="31" cy="24" r="2" fill="#ef4444" />
        </svg>
      );
    } else if (seed === 1) {
      // Brunette in Emerald Jacket
      return (
        <svg className="w-full h-full animate-fade-in" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" fill="rgba(255, 255, 255, 0.05)" />
          {/* Shoulders */}
          <path d="M7 31 C11 25, 29 25, 33 31 Z" fill="#065f46" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="0.5" />
          {/* Head */}
          <circle cx="20" cy="19" r="7" fill="#fed7aa" />
          {/* Hair */}
          <path d="M14 14 C12 21, 16 24, 20 24 C24 24, 28 21, 26 14 C26 10, 14 10, 14 14 Z" fill="#451a03" />
          <circle cx="20" cy="16" r="5" fill="#fed7aa" />
          {/* Hands */}
          <circle cx="10" cy="23" r="1.5" fill="#fed7aa" />
          <circle cx="30" cy="23" r="1.5" fill="#fed7aa" />
        </svg>
      );
    } else if (seed === 2) {
      // Red Coat Guest with Beanie
      return (
        <svg className="w-full h-full animate-fade-in" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" fill="rgba(255, 255, 255, 0.05)" />
          {/* Shoulders */}
          <path d="M6 31 C10 24, 30 24, 34 31 Z" fill="#991b1b" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="0.5" />
          {/* Head */}
          <circle cx="20" cy="18" r="7.5" fill="#fbcfe8" />
          {/* Beanie */}
          <path d="M13 18 C13 10, 27 10, 27 18 Z" fill="#18181b" />
          <rect x="12" y="16" width="16" height="3" rx="1.5" fill="#3f3f46" />
        </svg>
      );
    } else {
      // Classy Silver Hair in Navy Suit
      return (
        <svg className="w-full h-full animate-fade-in" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" fill="rgba(255, 255, 255, 0.05)" />
          {/* Shoulders */}
          <path d="M6 31 C10 24, 30 24, 34 31 Z" fill="#1e3a8a" stroke="rgba(255, 255, 255, 0.15)" strokeWidth="0.5" />
          <path d="M18 26 L20 28 L22 26 Z" fill="#ffffff" />
          {/* Head */}
          <circle cx="20" cy="18" r="7" fill="#ffedd5" />
          {/* Silver Hair */}
          <path d="M14 15 C15 10, 25 10, 26 15 C24 14, 21 13, 20 15 Z" fill="#d4d4d8" />
          <circle cx="20" cy="17" r="5" fill="#ffedd5" />
        </svg>
      );
    }
  };

  const renderTableLayout = (tableOrCapacity, isSelected, isUnavailable, isOccupied, isTooSmall) => {
    const table = typeof tableOrCapacity === 'object' ? tableOrCapacity : { tableNumber: `Table ${tableOrCapacity}`, seatingCapacity: tableOrCapacity };
    const capacity = table.seatingCapacity;
    const isRound = capacity <= 4;
    
    // Determine colors/gradients dynamically
    let tableBorderColor = 'rgba(255,255,255,0.15)';
    let tableBg = 'url(#marbleBg)';
    let chairBorderColor = 'rgba(255,255,255,0.15)';
    let chairBg = 'rgba(255,255,255,0.03)';
    let tableLabelColor = 'text-[#c2c2cb]';

    if (isUnavailable) {
      tableBorderColor = 'rgba(239, 68, 68, 0.2)';
      tableBg = 'url(#occupiedBg)';
      chairBorderColor = 'rgba(239, 68, 68, 0.15)';
      chairBg = 'rgba(239, 68, 68, 0.02)';
      tableLabelColor = 'text-red-500/50';
    } else if (isSelected) {
      tableBorderColor = '#FF4B60';
      tableBg = 'url(#woodBg)';
      chairBorderColor = '#FF4B60';
      chairBg = 'rgba(255, 75, 96, 0.1)';
      tableLabelColor = 'text-white font-extrabold';
    } else {
      tableBorderColor = 'rgba(16, 185, 129, 0.35)';
      tableBg = 'url(#marbleBg)';
      chairBorderColor = 'rgba(16, 185, 129, 0.3)';
      chairBg = 'rgba(16, 185, 129, 0.05)';
      tableLabelColor = 'text-emerald-400 font-bold';
    }

    const renderSeat = (key, styleProps) => {
      // Calculate seating pull-out offset dynamically when selected
      let offsetStyle = { ...styleProps };
      if (isSelected) {
        if (styleProps.top && parseInt(styleProps.top) < 10) offsetStyle.top = '-2px';
        if (styleProps.bottom && parseInt(styleProps.bottom) < 10) offsetStyle.bottom = '-2px';
        if (styleProps.left && parseInt(styleProps.left) < 10) offsetStyle.left = '-2px';
        if (styleProps.right && parseInt(styleProps.right) < 10) offsetStyle.right = '-2px';
      }

      return (
        <div 
          key={key} 
          className={`absolute w-6 h-6 rounded-full transition-all duration-300 border flex items-center justify-center overflow-hidden z-10 ${
            isSelected 
              ? 'shadow-[0_0_10px_rgba(255,75,96,0.4)] scale-110' 
              : isUnavailable && !isOccupied
                ? 'opacity-40'
                : 'hover:scale-105'
          }`}
          style={{
            ...offsetStyle,
            borderColor: chairBorderColor,
            backgroundColor: isOccupied ? 'transparent' : chairBg,
          }}
        >
          {isOccupied ? (
            renderDinerTopDown(key, table.tableNumber)
          ) : (
            // Top-down upholstery lines or blank chair
            <svg className="w-full h-full opacity-60" viewBox="0 0 24 24" fill="none">
              <path d="M4 12 C4 8, 20 8, 20 12 C20 16, 4 16, 4 12 Z" stroke={chairBorderColor} strokeWidth="1" />
            </svg>
          )}
        </div>
      );
    };

    const chairs = [];
    if (isRound) {
      if (capacity === 2) {
        chairs.push(renderSeat(0, { top: '2px', left: '26px' }));
        chairs.push(renderSeat(1, { bottom: '2px', left: '26px' }));
      } else {
        // Capacity 4
        chairs.push(renderSeat(0, { top: '2px', left: '26px' }));
        chairs.push(renderSeat(1, { bottom: '2px', left: '26px' }));
        chairs.push(renderSeat(2, { left: '2px', top: '26px' }));
        chairs.push(renderSeat(3, { right: '2px', top: '26px' }));
      }

      return (
        <div className="w-[76px] h-[76px] relative flex items-center justify-center shrink-0">
          {/* Shared Defs for SVGs rendered inside this table container */}
          <svg className="absolute w-0 h-0">
            <defs>
              <radialGradient id="marbleBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2e2b34" />
                <stop offset="80%" stopColor="#1b1920" />
                <stop offset="100%" stopColor="#110f14" />
              </radialGradient>
              <radialGradient id="woodBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#5d4332" />
                <stop offset="85%" stopColor="#3b271d" />
                <stop offset="100%" stopColor="#2a1a12" />
              </radialGradient>
              <radialGradient id="occupiedBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#3b1111" />
                <stop offset="90%" stopColor="#1c0707" />
                <stop offset="100%" stopColor="#140404" />
              </radialGradient>
              <radialGradient id="candleGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="1" />
                <stop offset="30%" stopColor="#f59e0b" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>

          {/* Outer chairs */}
          {chairs}

          {/* Table Top */}
          <div 
            className="w-[44px] h-[44px] rounded-full border transition-all duration-300 flex flex-col items-center justify-center relative z-20 overflow-hidden"
            style={{ borderColor: tableBorderColor }}
          >
            {/* Base SVG details */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="48" fill={tableBg} />
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" strokeDasharray="3 3" />
              
              {isOccupied ? (
                <>
                  {/* Dining state: Plates and red wine cups */}
                  <circle cx="50" cy="50" r="14" fill="#310f0f" stroke="#7f1d1d" strokeWidth="1" />
                  <circle cx="50" cy="50" r="10" fill="#fbbf24" opacity="0.9" />
                  <circle cx="48" cy="46" r="1.5" fill="#b91c1c" />
                  <circle cx="52" cy="52" r="1.5" fill="#047857" />
                  <circle cx="34" cy="38" r="2.5" fill="#b91c1c" />
                  <circle cx="66" cy="62" r="2.5" fill="#b91c1c" />
                </>
              ) : isSelected ? (
                <>
                  {/* Selected: Bubbly ice bucket setup */}
                  <circle cx="50" cy="50" r="12" fill="#1e1b4b" stroke="#f59e0b" strokeWidth="1" />
                  <rect x="37" y="47" width="26" height="6" rx="1.5" fill="#f59e0b" />
                  <path d="M49 38 L51 38 L51 45 L49 45 Z" fill="#047857" />
                  <circle cx="50" cy="37" r="1" fill="#f59e0b" />
                </>
              ) : (
                <>
                  {/* Available: Pulsing dining candle */}
                  <circle cx="50" cy="50" r="6" fill="#18181b" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
                  <circle cx="50" cy="50" r="2" fill="#fbbf24" className="animate-pulse" />
                  <circle cx="50" cy="50" r="16" fill="url(#candleGlow)" opacity="0.15" className="animate-pulse" />
                </>
              )}
            </svg>

            {/* Glowing active indicator */}
            {isSelected && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4B60] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF4B60]"></span>
              </span>
            )}

            {/* Table Metadata Overlay */}
            <div className={`relative z-30 flex flex-col items-center justify-center text-center ${tableLabelColor}`}>
              <span className="text-[9px] font-black tracking-wider leading-none">{table.tableNumber.replace('Table ', '')}</span>
              <span className="text-[6px] opacity-70 mt-0.5 tracking-wider font-mono">CAP {capacity}</span>
            </div>
          </div>
        </div>
      );
    } else {
      // Rectangular table layout (6, 8, 10 capacity)
      if (capacity === 6) {
        chairs.push(renderSeat(0, { top: '2px', left: '10px' }));
        chairs.push(renderSeat(1, { top: '2px', left: '35px' }));
        chairs.push(renderSeat(2, { top: '2px', left: '60px' }));
        chairs.push(renderSeat(3, { bottom: '2px', left: '10px' }));
        chairs.push(renderSeat(4, { bottom: '2px', left: '35px' }));
        chairs.push(renderSeat(5, { bottom: '2px', left: '60px' }));
      } else {
        // Capacity 8 or 10
        chairs.push(renderSeat(0, { top: '2px', left: '10px' }));
        chairs.push(renderSeat(1, { top: '2px', left: '35px' }));
        chairs.push(renderSeat(2, { top: '2px', left: '60px' }));
        chairs.push(renderSeat(3, { bottom: '2px', left: '10px' }));
        chairs.push(renderSeat(4, { bottom: '2px', left: '35px' }));
        chairs.push(renderSeat(5, { bottom: '2px', left: '60px' }));
        chairs.push(renderSeat(6, { left: '2px', top: '28px' }));
        chairs.push(renderSeat(7, { right: '2px', top: '28px' }));
        
        if (capacity === 10) {
          chairs.push(renderSeat(8, { left: '14px', top: '28px' }));
          chairs.push(renderSeat(9, { right: '14px', top: '28px' }));
        }
      }

      return (
        <div className="w-[94px] h-[80px] relative flex items-center justify-center shrink-0">
          {/* Outer chairs */}
          {chairs}

          {/* Table Top */}
          <div 
            className="w-[62px] h-[36px] rounded border transition-all duration-300 flex flex-col items-center justify-center relative z-20 overflow-hidden"
            style={{ borderColor: tableBorderColor }}
          >
            {/* SVG Details */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 120 70">
              <rect x="2" y="2" width="116" height="66" rx="6" fill={tableBg} />
              <rect x="8" y="8" width="104" height="54" rx="4" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" strokeDasharray="3 3" />
              
              {isOccupied ? (
                <>
                  {/* Banquet dining setups */}
                  <rect x="40" y="25" width="40" height="20" rx="4" fill="#310f0f" stroke="#7f1d1d" strokeWidth="1" />
                  <ellipse cx="60" cy="35" rx="14" ry="8" fill="#f59e0b" />
                  <circle cx="52" cy="35" r="1.5" fill="#b91c1c" />
                  <circle cx="68" cy="35" r="1.5" fill="#047857" />
                  <circle cx="20" cy="20" r="5" fill="#ffffff" opacity="0.9" />
                  <circle cx="100" cy="20" r="5" fill="#ffffff" opacity="0.9" />
                  <circle cx="20" cy="50" r="5" fill="#ffffff" opacity="0.9" />
                  <circle cx="100" cy="50" r="5" fill="#ffffff" opacity="0.9" />
                </>
              ) : isSelected ? (
                <>
                  {/* Elite VIP runner and drinks */}
                  <rect x="20" y="28" width="80" height="14" fill="rgba(245, 158, 11, 0.15)" stroke="#f59e0b" strokeWidth="0.5" />
                  <circle cx="60" cy="35" r="8" fill="#1e1b4b" stroke="#f59e0b" strokeWidth="0.5" />
                  <path d="M59 26 L61 26 L61 31 L59 31 Z" fill="#047857" />
                </>
              ) : (
                <>
                  <rect x="35" y="32" width="50" height="6" rx="3" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
                  <circle cx="60" cy="35" r="3" fill="#fbbf24" className="animate-pulse" />
                </>
              )}
            </svg>

            {/* Glowing active indicator */}
            {isSelected && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4B60] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF4B60]"></span>
              </span>
            )}

            {/* Table Metadata */}
            <div className={`relative z-30 flex flex-col items-center justify-center text-center ${tableLabelColor}`}>
              <span className="text-[9px] font-black tracking-wider leading-none">{table.tableNumber.replace('Table ', '')}</span>
              <span className="text-[6px] opacity-70 mt-0.5 tracking-wider font-mono">CAP {capacity}</span>
            </div>
          </div>
        </div>
      );
    }
  };

  const getTableCoordinates = (tableNumber, index) => {
    // Premium hand-curated percentage-based coordinates for unified restaurant floorplan
    const presetPositions = {
      'Table 01': { top: '18%', left: '16%' },
      'Table 02': { top: '50%', left: '16%' },
      'Table 07': { top: '82%', left: '16%' },
      'Table 03': { top: '22%', left: '38%' },
      'Table 10': { top: '50%', left: '50%' }, // Grand Imperial Center Table
      'Table 04': { top: '78%', left: '38%' },
      'Table 08': { top: '22%', left: '62%' },
      'Table 09': { top: '78%', left: '62%' },
      'Table 05': { top: '18%', left: '84%' },
      'Table 06': { top: '50%', left: '84%' },
    };

    if (presetPositions[tableNumber]) {
      return presetPositions[tableNumber];
    }

    // Elegant fallback grid system for dynamically added database tables
    const fallbackGrid = [
      { top: '30%', left: '20%' },
      { top: '30%', left: '50%' },
      { top: '30%', left: '80%' },
      { top: '52%', left: '35%' },
      { top: '52%', left: '65%' },
      { top: '74%', left: '20%' },
      { top: '74%', left: '50%' },
      { top: '74%', left: '80%' },
    ];

    return fallbackGrid[index % fallbackGrid.length];
  };

  // Fetch initial db tables on load
  useEffect(() => {
    const fetchDbData = async () => {
      try {
        const tablesRes = await fetch('/api/tables');
        const tablesData = await tablesRes.json();

        if (tablesData.success) {
          setDbTables(tablesData.data);
        }
      } catch (err) {
        console.error('Error loading restaurant DB metadata:', err);
      } finally {
        setLoadingDb(false);
      }
    };
    fetchDbData();
  }, []);

  // Fetch occupied reservations when selectedDate changes
  useEffect(() => {
    if (!selectedDate) {
      setExistingReservations([]);
      return;
    }

    const fetchReservations = async () => {
      setLoadingReservations(true);
      try {
        const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
        const res = await fetch(`/api/reservations?bookingType=table&date=${dateStr}`);
        const data = await res.json();
        if (data.success) {
          // Filter out cancelled bookings
          const active = data.reservations.filter(r => r.status !== 'cancelled');
          setExistingReservations(active);
        }
      } catch (err) {
        console.error('Error fetching dynamic table occupancy:', err);
      } finally {
        setLoadingReservations(false);
      }
    };

    fetchReservations();
  }, [selectedDate]);

  // Generate Current Month Calendar grids
  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    setFirstDayOfWeek(firstDayIndex);

    const totalDays = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(year, month, d));
    }
    setMonthDays(days);
  }, []);



  // Check if a table is booked at the selected date and time slot
  const isTableOccupied = (tableNumber) => {
    return existingReservations.some(res => 
      res.tableNumber === tableNumber && 
      res.timeSlot === selectedTimeSlot
    );
  };

  const tablesSource = dbTables.length > 0 ? dbTables : defaultTables;
  const totalTablesCount = tablesSource.length;
  const availableTables = tablesSource.filter(t => t.seatingCapacity >= guestsCount && !isTableOccupied(t.tableNumber));
  const availableCount = availableTables.length;

  // Extract all unique zone names dynamically from tablesSource
  const availableZones = Array.from(new Set(tablesSource.map(t => t.zoneName || 'Main Dining Room')));

  // Synchronize selectedZone with availableZones if needed
  useEffect(() => {
    if (availableZones.length > 0) {
      const lowerZones = availableZones.map(z => z?.toLowerCase());
      if (!selectedZone || !lowerZones.includes(selectedZone.toLowerCase())) {
        setSelectedZone(availableZones[0]);
      }
    }
  }, [availableZones, selectedZone]);

  // Trigger Razorpay and confirm booking
  const handlePayment = async () => {
    if (!selectedDate || paying) return;
    if (!bookingForm.name.trim() || bookingForm.phone.length !== 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setPaying(true);
    setErrorMsg('');

    try {
      const coverAmount = guestsCount * 200; // ₹200 cover deposit per guest
      const formattedDate = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

      // Step 1: Create Razorpay order
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: coverAmount,
          eventName: 'Table Cover Reservation',
          customerName: bookingForm.name,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderData.success) throw new Error(orderData.error || 'Razorpay initialization failed');

      // Step 2: Open Razorpay checkout modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        image: 'https://magnetclubandrestro.com/of_logo.jpg',
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Magnet Club & Restro',
        description: `Table Seating Booking Cover - ${selectedTimeSlot} on ${formattedDate}`,
        order_id: orderData.order.id,
        handler: async function (response) {
          // Step 3: Create table reservation in MongoDB
          try {
            const generatedEmail = `${bookingForm.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest'}@magnet.com`;
            const referredBy = (typeof window !== 'undefined' && sessionStorage.getItem('booking_referred_by')) || new URLSearchParams(window.location.search).get('where') || null;
            
            const res = await fetch('/api/reservations', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                bookingType: 'table',
                name: bookingForm.name,
                phone: bookingForm.phone,
                email: generatedEmail,
                date: formattedDate,
                timeSlot: selectedTimeSlot,
                guestsCount: guestsCount,
                zoneName: selectedTable?.zoneName || 'Main Dining Room',
                tableNumber: selectedTable?.tableNumber || 'Auto-Assigned',
                eventType: 'Casual Dining',
                specialRequests: specialRequests || `Razorpay Paid Cover: ₹${coverAmount}. Order: ${response.razorpay_order_id}`,
                referredBy
              })
            });

            const data = await res.json();
            if (data.success) {
              setIsBookModalOpen(false);
              // Redirect to success tickets pass
              router.push(`/Reservations/table/${data.reservation._id}`);
            } else {
              alert(data.error || 'Failed to register reservation. Please contact our front desk.');
            }
          } catch (err) {
            console.error('Reservation registration error:', err);
            alert('Failed to register reservation. Please contact support.');
          }
          setPaying(false);
        },
        prefill: {
          name: bookingForm.name,
          contact: bookingForm.phone,
          email: `${bookingForm.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest'}@magnet.com`
        },
        theme: {
          color: '#D72638',
          backdrop_color: 'rgba(5, 5, 5, 0.9)',
        },
        modal: {
          ondismiss: function () {
            setPaying(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Payment initialization error:', err);
      alert('Failed to initialize payment. Please try again.');
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030303] text-white relative overflow-x-hidden font-sans">
      {/* Background Grids & Glows */}
      <div className="absolute inset-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#150d1a_0%,#030303_70%)] pointer-events-none z-0" />
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(215,38,56,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(215,38,56,0.3)_1px,transparent_1px)] bg-[size:80px_80px] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_25%,rgba(215,38,56,0.08)_0%,transparent_40%),radial-gradient(circle_at_90%_75%,rgba(155,89,240,0.06)_0%,transparent_45%)] pointer-events-none z-0" />

      <AnimatePresence mode="wait">
        <motion.div
          key="booking-flow-lobby"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          {/* Full-bleed Video Hero Section */}
          <div className="relative min-h-[60vh] md:min-h-[90vh] px-4 md:px-8 py-14 md:py-32 flex flex-col justify-center items-center text-center overflow-hidden mb-8 md:mb-16">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(215,38,56,0.08)_0%,transparent_50%),radial-gradient(ellipse_at_70%_80%,rgba(155,89,240,0.06)_0%,transparent_50%)] pointer-events-none z-10" />
            <video 
              autoPlay 
              loop 
              muted 
              playsInline 
              className="absolute inset-0 w-full h-full object-cover z-0 opacity-30 pointer-events-none"
            >
              <source src="/videos/video-left.mp4" type="video/mp4" media="(min-width: 769px)" />
              <source src="/videos/pvt_sp.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
            
            {/* Floating Back Button */}
            <Link href="/Reservations" className="absolute top-4 md:top-8 left-4 md:left-8 z-20 inline-flex items-center gap-2 bg-black/40 border border-white/10 text-[#a1a1aa] hover:text-white px-3.5 py-1.5 md:px-5 md:py-2.5 rounded-full text-[9px] md:text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:bg-white/5 hover:translate-x-[-4px] backdrop-blur-md">
              <ArrowLeft size={12} /> Back to Options
            </Link>
 
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-semibold text-[9px] md:text-sm tracking-[0.2em] md:tracking-[0.4em] uppercase text-[#a1a1aa] z-10 mb-3 md:mb-6 flex items-center gap-2 md:gap-3"
            >
              <span className="w-5 md:w-8 h-[1px] bg-red-600/40" />
              Premium Dining Seating
              <span className="w-5 md:w-8 h-[1px] bg-red-600/40" />
            </motion.div>
 
            <motion.h1
              className="text-3xl sm:text-4xl md:text-8xl lg:text-9xl font-black leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular z-10 mb-4 md:mb-8"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              TABLE BOOKING
            </motion.h1>
          </div>
 
          <div className="max-w-[1000px] mx-auto px-4 md:px-8 pb-10 md:pb-24">
            
            {/* Perfect For Any Occasion */}
            <div className="mb-10 md:mb-24 text-center">
              <h2 className="text-xl md:text-4xl font-extrabold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-white to-[#FF4B60] londrina-shadow-regular mb-6 md:mb-12">
                PERFECT FOR ANY OCCASION
              </h2>
              <ul className="flex flex-wrap justify-center items-center gap-3 md:gap-12 max-w-[800px] mx-auto">
                {['Sleek Dates', 'Family Lunches', 'VIP Nightlife', 'Exclusive Banquets'].map((occ) => (
                  <li key={occ} className="font-bold text-[10px] sm:text-xs md:text-lg tracking-wider md:tracking-widest uppercase text-[#c2c2cb] hover:text-white transition-all duration-300 flex items-center gap-1.5 md:gap-2 cursor-default hover:scale-105">
                    <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-[#FF4B60] shadow-[0_0_8px_#FF4B60]" />
                    {occ}
                  </li>
                ))}
              </ul>
            </div>

            {/* Cinematic Image Showcase Gallery */}
            <div className="w-full max-w-[750px] mx-auto mb-10 md:mb-20 flex flex-col items-center gap-3 md:gap-6">
              <div className="relative w-full h-[160px] sm:h-[220px] md:h-[420px] rounded-2xl md:rounded-3xl border border-white/10 bg-black/40 shadow-2xl overflow-hidden flex justify-center items-center">
                <div className="absolute inset-0 overflow-hidden z-0 opacity-20 pointer-events-none blur-3xl scale-110">
                  <div 
                    className="w-full h-full bg-cover bg-center transition-all duration-500" 
                    style={{ backgroundImage: `url(${galleryImages[activeImgIndex]})` }} 
                  />
                </div>
                <div className="relative z-10 w-full h-full">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImgIndex}
                      src={galleryImages[activeImgIndex]}
                      alt="Restaurant Ambiance"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute bottom-4 left-4 z-20 bg-black/60 border border-white/15 px-3 py-1 rounded-full backdrop-blur-md">
                    <span className="text-[9px] md:text-[10px] font-bold tracking-widest text-[#FF4B60] uppercase">
                      AMBIANCE
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center items-center gap-1.5 md:gap-3 w-full overflow-x-auto py-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIndex(idx)}
                    className={`relative w-[40px] sm:w-[48px] md:w-[76px] h-[26px] sm:h-[32px] md:h-[52px] rounded-lg md:rounded-xl border overflow-hidden cursor-pointer p-0 transition-all duration-300 ${activeImgIndex === idx ? 'border-[#FF4B60] scale-105 shadow-[0_0_12px_rgba(255,75,96,0.25)]' : 'border-white/10 hover:border-white/30'}`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover opacity-75 hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>

            {/* Premium Ticket Card */}
            <div className="w-full flex justify-center mb-10 md:mb-24">
              <BorderGlow
                edgeSensitivity={30}
                glowColor="349 84 54"
                backgroundColor="transparent"
                borderRadius={24}
                glowRadius={40}
                glowIntensity={1.8}
                coneSpread={25}
                animated={true}
                colors={['#D72638', '#FF4B60', '#151515']}
                className="w-full max-w-[750px]"
              >
                <div 
                  className="relative w-full bg-gradient-to-br from-[#19141e]/85 to-[#0a080c]/95 border border-white/10 rounded-2xl md:rounded-3xl flex flex-col md:flex-row overflow-hidden shadow-2xl backdrop-blur-2xl cursor-pointer hover:border-white/20 transition-all duration-500 hover:scale-[1.01]"
                  onClick={() => {
                    bookNowRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <div className="flex-1.6 p-4 sm:p-5 md:p-10 border-b-2 md:border-b-0 md:border-r-2 border-dashed border-white/15 flex flex-col justify-between gap-3 sm:gap-4 md:gap-6 relative">
                    {/* Corner cutouts for ticket aesthetic (only visible on desktop) */}
                    <div className="hidden md:block absolute -right-[13px] top-0 w-6 h-6 rounded-full bg-[#030303] border-b border-white/10 z-20" />
                    <div className="hidden md:block absolute -right-[13px] bottom-0 w-6 h-6 rounded-full bg-[#030303] border-t border-white/10 z-20" />

                    <div className="font-bold text-[8px] md:text-xs tracking-[0.25em] md:tracking-[0.35em] text-[#FF4B60] uppercase flex items-center gap-1 md:gap-2">
                      <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-[#FF4B60]" />
                      MAGNET CLUB & RESTRO
                      <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-[#FF4B60]" />
                    </div>
                    <div>
                      <h1 className="text-lg sm:text-xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular mb-1 md:mb-3">
                        TABLE RESERVATION
                      </h1>
                      <p className="text-[10px] sm:text-xs md:text-sm text-[#c2c2cb] leading-relaxed max-w-[440px]">
                        Secure premium tables in Patna's finest dining club. Choose your preferred seating to watch live jazz, dine cozy by the fireplace, or enjoy the sky terrace drafts.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 md:gap-4 mt-0.5 md:mt-2">
                      <span className="flex items-center gap-1 text-[8px] md:text-[10px] font-bold tracking-widest text-[#a1a1aa] uppercase"><Flame size={10} className="text-red-500" /> Ambient Fireplace</span>
                      <span className="flex items-center gap-1 text-[8px] md:text-[10px] font-bold tracking-widest text-[#a1a1aa] uppercase"><Music size={10} className="text-[#FF4B60]" /> Live Music Views</span>
                      <span className="flex items-center gap-1 text-[8px] md:text-[10px] font-bold tracking-widest text-[#a1a1aa] uppercase"><MapPin size={10} className="text-emerald-400" /> GV Mall, Patna</span>
                    </div>
                  </div>
                  <div className="flex-1 p-4 sm:p-5 md:p-10 bg-white/[0.01] flex flex-col items-center justify-center text-center gap-2 md:gap-4">
                    <div className="flex flex-col gap-0.5 md:gap-1">
                      <span className="text-[8px] md:text-[10px] font-bold tracking-widest text-[#a1a1aa] uppercase">COVER DEPOSIT</span>
                      <div className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-white">₹200<span className="text-[10px] sm:text-xs md:text-sm font-medium text-[#c2c2cb]">/person</span></div>
                    </div>
                    <span className="font-bold text-[8px] md:text-[10px] tracking-widest text-white uppercase bg-red-600/15 border border-red-600/35 px-2.5 py-0.5 md:px-4 md:py-1.5 rounded-full shadow-[0_0_15px_rgba(215,38,56,0.15)]">
                      FULLY REDEEMABLE
                    </span>
                  </div>
                </div>
              </BorderGlow>
            </div>

            {/* Suite Specifications */}
            <div className="w-full max-w-[750px] mx-auto mb-10 md:mb-20 bg-white/[0.02] border border-white/[0.04] rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-10 backdrop-blur-2xl shadow-xl">
              <div className="mb-4 md:mb-8">
                <span className="font-semibold text-[8px] md:text-[10px] tracking-[0.3em] text-[#FF4B60] uppercase block mb-1">DINING STANDARDS</span>
                <h2 className="text-base md:text-3xl font-extrabold tracking-wide londrina-shadow-regular">THE DINING SPECIFICATIONS</h2>
              </div>
              
              <div className="flex flex-col">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] py-3 md:py-6 border-t border-white/10 gap-2 md:gap-4 items-start">
                  <div className="flex items-center gap-3 md:gap-6">
                    <span className="font-extrabold text-xs sm:text-sm md:text-lg text-white/30">01</span>
                    <h3 className="font-extrabold text-[10px] sm:text-xs md:text-sm tracking-wider uppercase text-white">REDEEMABLE COVER DEPOSIT</h3>
                  </div>
                  <p className="text-[10px] sm:text-[11px] md:text-sm text-[#c2c2cb] leading-relaxed">
                    Your ₹200 per guest booking deposit is fully redeemable. The complete amount is automatically credited as a cover charge against your final food, snacks, and drink orders upon arrival.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] py-3 md:py-6 border-y border-red-600/15 bg-red-950/[0.03] gap-2 md:gap-4 items-start">
                  <div className="flex items-center gap-3 md:gap-6">
                    <span className="font-extrabold text-xs sm:text-sm md:text-lg text-red-500">02</span>
                    <h3 className="font-extrabold text-[10px] sm:text-xs md:text-sm tracking-wider uppercase text-red-500">15-MINUTE HOLD POLICY</h3>
                  </div>
                  <p className="text-[10px] sm:text-[11px] md:text-sm text-[#c2c2cb] leading-relaxed">
                    To maintain fairness to other waiting patrons, reserved tables are held strictly for <strong className="text-red-400">15 minutes past the chosen time slot</strong>. Unclaimed slots will be automatically cancelled.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_1.5fr] py-3 md:py-6 border-b border-white/10 gap-2 md:gap-4 items-start">
                  <div className="flex items-center gap-3 md:gap-6">
                    <span className="font-extrabold text-xs sm:text-sm md:text-lg text-white/30">03</span>
                    <h3 className="font-extrabold text-[10px] sm:text-xs md:text-sm tracking-wider uppercase text-white">EXACT TABLE ASSIGNMENT</h3>
                  </div>
                  <p className="text-[10px] sm:text-[11px] md:text-sm text-[#c2c2cb] leading-relaxed">
                    Select your exact preferred table on our interactive visual restaurant layout. We scan active databases to block double-bookings.
                  </p>
                </div>
              </div>
            </div>

            {/* Premium Book Now CTA Card */}
            <div className="w-full max-w-[750px] mx-auto mt-10 md:mt-16 flex justify-center relative z-20" ref={bookNowRef}>
              <BorderGlow
                edgeSensitivity={20}
                glowColor="349 84 54"
                backgroundColor="transparent"
                borderRadius={24}
                glowRadius={35}
                glowIntensity={1.5}
                coneSpread={25}
                animated={true}
                colors={['#D72638', '#FF4B60', '#151515']}
                className="w-full"
              >
                <div className="w-full bg-gradient-to-br from-[#19141e]/75 to-[#0a080c]/95 border border-white/8 rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-12 text-center shadow-2xl backdrop-blur-2xl">
                  <h2 className="text-xl md:text-4xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular mb-2 md:mb-4">
                    SECURE YOUR SEATING
                  </h2>
                  <p className="text-[10px] sm:text-xs md:text-sm text-[#c2c2cb] max-w-[500px] mx-auto mb-4 md:mb-8 leading-relaxed">
                    Ready to dine at Patna's elite club? Choose your preferred date, select your dining slot, and pay ₹200 per person cover deposit to secure your spot.
                  </p>
                  <button 
                    onClick={() => {
                      setIsBookModalOpen(true);
                      setBookingStep(1);
                      setSelectedDate(null);
                      setSelectedTable(null);
                    }}
                    className="w-full md:w-auto inline-flex items-center justify-center bg-[#D72638] border border-[#D72638] text-white hover:bg-transparent hover:text-[#D72638] duration-300 font-extrabold tracking-widest px-6 py-2 md:px-8 md:py-3 rounded-full text-[10px] md:text-sm uppercase shadow-[0_0_25px_rgba(215,38,56,0.25)] hover:shadow-[0_0_30px_rgba(215,38,56,0.4)] hover:-translate-y-0.5 cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </BorderGlow>
            </div>

            {/* Any Queries Contact Section */}
            <div className="mt-12 md:mt-20 text-center">
              <h2 className="text-lg md:text-3xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-white to-[#FF4B60] londrina-shadow-regular mb-2 md:mb-4">
                ANY QUERIES?
              </h2>
              <p className="text-[10px] sm:text-xs md:text-sm text-[#c2c2cb] max-w-[520px] mx-auto mb-4 md:mb-8 leading-relaxed">
                Need special menus, birthday party arrangements, or corporate bookings? Speak to our reservations manager.
              </p>
              <div className="flex flex-wrap justify-center gap-2 md:gap-4">
                <a href="tel:+919241221332" className="inline-flex items-center justify-center bg-white/[0.02] border border-white/10 text-white hover:bg-white/5 px-4 py-2 md:px-5 md:py-2.5 rounded-full text-[9px] md:text-xs font-bold uppercase tracking-wider transition-all duration-300">
                  <Phone size={12} className="mr-1.5" />
                  <span>Call +91 92412 21332</span>
                </a>
                <a href="https://wa.me/919241221332" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center bg-white/[0.02] border border-white/10 text-white hover:bg-white/5 px-4 py-2 md:px-5 md:py-2.5 rounded-full text-[9px] md:text-xs font-bold uppercase tracking-wider transition-all duration-300">
                  <MessageCircle size={12} className="mr-1.5" />
                  <span>WhatsApp Reservation</span>
                </a>
              </div>
            </div>

          </div>
        </motion.div>
      </AnimatePresence>

      {/* Razorpay Script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Progressive Multi-step Modal */}
      <AnimatePresence>
        {isBookModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8 table-book-overlay">
            <motion.div
              className="absolute inset-0 bg-black/88 backdrop-blur-md"
              onClick={() => !paying && setIsBookModalOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="relative z-10 w-full max-w-lg bg-gradient-to-br from-[#141018]/98 to-[#0a080c]/99 border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent table-book-modal"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="table-modal-mobile-handle" />
              <button 
                className="absolute top-6 right-6 bg-transparent border-none text-white/40 hover:text-white text-2xl font-light cursor-pointer transition-colors leading-none table-book-close" 
                onClick={() => !paying && setIsBookModalOpen(false)}
              >
                ×
              </button>

              <AnimatePresence mode="wait">
                {/* STEP 1: SELECT DATE */}
                {bookingStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col"
                  >
                    <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular text-center mb-2">
                      SELECT DATE
                    </h2>
                    <p className="text-xs text-[#a1a1aa] text-center mb-6">Choose your dining date</p>
                    
                    <div className="w-full mt-2">
                      <div className="grid grid-cols-7 text-center mb-4 gap-2">
                        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((wd) => (
                          <div key={wd} className="text-[10px] font-bold text-white/40 tracking-wider uppercase">
                            {wd}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                          <div key={`empty-${i}`} className="aspect-square" />
                        ))}
                        {monthDays.map((day, idx) => {
                          const dayNum = day.getDate();
                          const isSelected = selectedDate && 
                                             selectedDate.getDate() === day.getDate() &&
                                             selectedDate.getMonth() === day.getMonth() &&
                                             selectedDate.getFullYear() === day.getFullYear();
                          
                          const today = new Date();
                          today.setHours(0,0,0,0);
                          const isPast = day < today;
                          
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                setSelectedDate(day);
                                setSelectedTable(null);
                                setBookingStep(2);
                              }}
                              disabled={isPast}
                              className={`aspect-square flex items-center justify-center rounded-xl text-sm font-semibold transition-all duration-300 border ${isSelected ? 'bg-white text-[#030303] border-white font-extrabold shadow-[0_0_15px_rgba(255,255,255,0.3)]' : isPast ? 'text-white/10 border-transparent cursor-not-allowed pointer-events-none' : 'text-[#c2c2cb] border-transparent hover:bg-white/5 hover:border-white/10'}`}
                            >
                              {dayNum}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: SELECT TIME SLOT & GUESTS COUNT */}
                {bookingStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col"
                  >
                    <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-3 table-modal-step-header">
                      <button className="bg-transparent border-none text-[#c2c2cb] hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer animate-fade-in table-step-back" onClick={() => setBookingStep(1)}>
                        <ArrowLeft size={12} />
                        <span>Change Date</span>
                      </button>
                      <span className="text-[10px] font-extrabold text-[#FF4B60] uppercase tracking-wider">
                        {selectedDate?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular text-center mb-2 animate-fade-in">
                      TIME SLOT
                    </h2>
                    <p className="text-xs text-[#a1a1aa] text-center mb-6">Choose your preferred dining slot</p>

                    {/* Time slots pill grid */}
                    <div className="mb-6">
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {hourlySlots.map(hour => (
                          <button
                            key={hour}
                            type="button"
                            onClick={() => handleHourClick(hour)}
                            className={`py-3.5 px-3 text-xs font-semibold text-center border rounded-xl transition-all duration-300 cursor-pointer ${getHourClass(hour)}`}
                          >
                            {hour}
                          </button>
                        ))}
                      </div>
                      
                      <div className="text-center mt-4 animate-fade-in">
                        <span className="text-[10px] font-black tracking-widest text-[#a1a1aa] bg-white/[0.03] border border-white/5 px-3 py-1.5 rounded-full uppercase">
                          {startHour && !endHour ? (
                            <span className="text-[#FF4B60] animate-pulse">Select end hour to set custom range</span>
                          ) : startHour && endHour ? (
                            <span>Selected: {startHour} to {endHour}</span>
                          ) : (
                            <span>Choose dining start hour</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular text-center mb-2 animate-fade-in">
                      GUEST COUNT
                    </h2>
                    <p className="text-xs text-[#a1a1aa] text-center mb-4">How many people are going to come with?</p>

                    {/* Guest Counter */}
                    <div className="flex items-center justify-center gap-8 py-5 bg-white/[0.02] border border-white/5 rounded-2xl mb-6">
                      <button 
                        type="button" 
                        onClick={() => setGuestsCount(prev => Math.max(1, prev - 1))}
                        className="w-10 h-10 rounded-full border border-white/10 hover:border-white/30 bg-transparent flex items-center justify-center text-white text-lg font-bold transition-all active:scale-90 cursor-pointer"
                      >
                        -
                      </button>
                      <div className="text-center min-w-[100px]">
                        <div className="text-3xl font-black text-white">{guestsCount}</div>
                        <div className="text-[10px] font-bold text-[#a1a1aa] uppercase tracking-wider mt-0.5">
                          {guestsCount === 1 ? 'Guest' : 'Guests'}
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setGuestsCount(prev => Math.min(20, prev + 1))}
                        className="w-10 h-10 rounded-full border border-white/10 hover:border-white/30 bg-transparent flex items-center justify-center text-white text-lg font-bold transition-all active:scale-90 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (startHour && !endHour) {
                          const startIndex = hourlySlots.indexOf(startHour);
                          const nextIndex = Math.min(hourlySlots.length - 1, startIndex + 2);
                          setEndHour(hourlySlots[nextIndex]);
                        }
                        setSelectedTable(null);
                        setBookingStep(3);
                      }}
                      className="w-full h-12 bg-[#D72638] hover:bg-transparent hover:text-[#D72638] border border-[#D72638] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(215,38,56,0.25)] hover:shadow-[0_0_25px_rgba(215,38,56,0.35)] cursor-pointer"
                    >
                      <span>Next: Select Table</span>
                      <ArrowRight size={14} />
                    </button>
                  </motion.div>
                )}

                {/* STEP 3: SELECT DYNAMIC TABLE */}
                {bookingStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col max-h-[85vh]"
                  >
                    <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3 table-modal-step-header">
                      <button className="bg-transparent border-none text-[#c2c2cb] hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer animate-fade-in table-step-back" onClick={() => setBookingStep(2)}>
                        <ArrowLeft size={12} />
                        <span>Change Slot & Guests</span>
                      </button>
                      <span className="text-[10px] font-extrabold text-[#FF4B60] uppercase tracking-wider">
                        {guestsCount} {guestsCount === 1 ? 'Guest' : 'Guests'} · {selectedTimeSlot}
                      </span>
                    </div>

                    <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular text-center mb-2 animate-fade-in">
                      SELECT YOUR TABLE
                    </h2>
                    
                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-3 mb-4 text-center animate-fade-in">
                      <span className="text-[9px] text-[#a1a1aa] uppercase tracking-wider block mb-0.5">Seating Availability</span>
                      <span className="text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
                        {availableCount} of {totalTablesCount} tables available
                      </span>
                      <span className="text-[9px] text-[#a1a1aa] block">for {guestsCount} guests at {selectedTimeSlot}</span>
                    </div>

                    {/* Premium Zone Switcher */}
                    <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent">
                      {availableZones.map((zone) => {
                        const isSelectedZone = selectedZone?.toLowerCase() === zone?.toLowerCase();
                        return (
                          <button
                            key={zone}
                            type="button"
                            onClick={() => {
                              setSelectedZone(zone);
                              setSelectedTable(null);
                            }}
                            className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                              isSelectedZone
                                ? 'bg-[#FF4B60] text-white border-transparent shadow-[0_0_12px_rgba(255,75,96,0.35)]'
                                : 'bg-white/[0.02] text-[#a1a1aa] border-white/5 hover:bg-white/[0.05] hover:text-white'
                            }`}
                          >
                            {zone.toLowerCase().includes('dining') ? '🍽️ ' : zone.toLowerCase().includes('vip') ? '🍷 ' : '🌿 '}
                            {zone}
                          </button>
                        );
                      })}
                    </div>

                    {/* View Switcher Bar */}
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex gap-1 bg-white/[0.02] border border-white/5 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setViewMode('floorplan')}
                          className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                            viewMode === 'floorplan'
                              ? 'bg-white/10 text-white shadow-sm'
                              : 'text-[#a1a1aa] hover:text-white'
                          }`}
                        >
                          Floor Plan
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('cards')}
                          className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                            viewMode === 'cards'
                              ? 'bg-white/10 text-white shadow-sm'
                              : 'text-[#a1a1aa] hover:text-white'
                          }`}
                        >
                          List view
                        </button>
                      </div>
                      <span className="text-[9px] text-[#a1a1aa] font-extrabold tracking-wider uppercase">
                        {viewMode === 'floorplan' ? 'Interactive Floor Map' : 'Dynamic Card Grid'}
                      </span>
                    </div>

                    {/* INTERACTIVE FLOOR PLAN VIEW */}
                    {viewMode === 'floorplan' && (
                      <div className="relative w-full h-[320px] bg-[#080809] border border-white/5 rounded-3xl overflow-hidden shadow-[inset_0_0_40px_rgba(0,0,0,0.9)] mb-4 animate-fade-in flex flex-col justify-between p-4">
                        {/* Premium Drafting Blueprint Grid Background */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none opacity-80" />
                        
                        {/* Environmental Landmarks based on Selected Zone */}
                        {selectedZone?.toLowerCase().includes('dining') && (
                          <>
                            {/* Live Jazz Stage */}
                            {/* <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-600/10 via-amber-500/20 to-amber-600/10 border border-amber-500/30 rounded-xl px-4 py-1 flex items-center gap-2 select-none shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                              <span className="text-[7px] font-black text-amber-400 tracking-widest uppercase">LIVE JAZZ PIANO</span>
                            </div> */}
                            {/* Cocktail Bar */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[180px] h-6 bg-gradient-to-r from-zinc-800 to-zinc-900 border border-white/10 rounded-full flex items-center justify-center shadow-lg select-none">
                              <span className="text-[7px] text-[#c2c2cb] font-black tracking-widest uppercase">🍸 PREMIUM MIXOLOGY BAR</span>
                            </div>
                          </>
                        )}

                        {selectedZone?.toLowerCase().includes('vip') && (
                          <>
                            {/* Fireplace / Champagne display center */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-amber-500/10 bg-amber-950/[0.03] flex flex-col items-center justify-center shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] select-none">
                              <span className="text-[6px] text-amber-500/90 font-black tracking-widest uppercase text-center">PRIVATE</span>
                              <span className="text-[5px] text-amber-500/50 uppercase tracking-widest mt-0.5">CELLAR</span>
                            </div>
                            {/* Dividers */}
                            <div className="absolute left-6 top-10 bottom-10 w-0.5 bg-gradient-to-b from-transparent via-amber-500/20 to-transparent opacity-50" />
                            <div className="absolute right-6 top-10 bottom-10 w-0.5 bg-gradient-to-b from-transparent via-amber-500/20 to-transparent opacity-50" />
                          </>
                        )}

                        {selectedZone?.toLowerCase().includes('terrace') && (
                          <>
                            {/* Aqua Botanical Fountain */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-emerald-500/20 bg-emerald-950/[0.04] shadow-[0_0_15px_rgba(16,185,129,0.15)] flex flex-col items-center justify-center select-none">
                              <div className="w-5 h-5 rounded-full border border-emerald-400/20 animate-ping absolute" />
                              <span className="text-[6px] text-emerald-400 font-black tracking-widest uppercase">FOUNTAIN</span>
                            </div>
                            {/* Botanical Ivy borders */}
                            <div className="absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r from-emerald-500/5 via-emerald-500/20 to-emerald-500/5 border-b border-emerald-900/30" />
                            <div className="absolute left-0 right-0 bottom-0 h-1.5 bg-gradient-to-r from-emerald-500/5 via-emerald-500/20 to-emerald-500/5 border-t border-emerald-900/30" />
                          </>
                        )}

                        {/* Interactive Tables Placement */}
                        <div className="absolute inset-0">
                          {(() => {
                            const tablesToRender = tablesSource.filter(t => {
                              if (!selectedZone) return true;
                              return t.zoneName?.trim().toLowerCase() === selectedZone.trim().toLowerCase();
                            });
                            
                            const finalTables = tablesToRender.length > 0 ? tablesToRender : tablesSource;

                            return finalTables.map((table, index) => {
                              const isTooSmall = table.seatingCapacity < guestsCount;
                              const isOccupied = isTableOccupied(table.tableNumber);
                              const isUnavailable = isTooSmall || isOccupied;
                              const isSelected = selectedTable?.tableNumber === table.tableNumber;
                              const coords = getTableCoordinates(table.tableNumber, index);

                              return (
                                <button
                                  key={table.tableNumber}
                                  type="button"
                                  disabled={isUnavailable}
                                  onClick={() => setSelectedTable(table)}
                                  style={{ top: coords.top, left: coords.left }}
                                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center p-1 rounded-2xl transition-all duration-300 ${
                                    isSelected
                                      ? 'scale-110 z-30'
                                      : isUnavailable
                                        ? 'opacity-40 cursor-not-allowed z-10'
                                        : 'hover:scale-105 active:scale-95 cursor-pointer z-20'
                                  }`}
                                >
                                  {renderTableLayout(table, isSelected, isUnavailable, isOccupied, isTooSmall)}
                                  <span className={`text-[8px] font-black tracking-widest mt-1 px-1.5 py-0.5 rounded-md uppercase border transition-all ${
                                    isSelected
                                      ? 'bg-[#FF4B60] text-white border-transparent shadow-[0_0_6px_rgba(255,75,96,0.35)]'
                                      : isUnavailable
                                        ? 'bg-red-500/10 text-red-500/60 border-red-500/20'
                                        : 'bg-white/5 text-[#c2c2cb] border-white/10 hover:border-white/30 hover:text-white'
                                  }`}>
                                    {table.tableNumber}
                                  </span>
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    )}

                    {/* DYNAMIC CARD GRID VIEW */}
                    {viewMode === 'cards' && (
                      <div className="overflow-y-auto pr-1 mb-4 max-h-[320px] scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
                          {(() => {
                            const tablesToRender = tablesSource.filter(t => {
                              if (!selectedZone) return true;
                              return t.zoneName?.trim().toLowerCase() === selectedZone.trim().toLowerCase();
                            });
                            
                            const finalTables = tablesToRender.length > 0 ? tablesToRender : tablesSource;

                            return finalTables.map((table, index) => {
                              const isTooSmall = table.seatingCapacity < guestsCount;
                              const isOccupied = isTableOccupied(table.tableNumber);
                              const isUnavailable = isTooSmall || isOccupied;
                              const isSelected = selectedTable?.tableNumber === table.tableNumber;

                              return (
                                <button
                                  key={table.tableNumber}
                                  type="button"
                                  disabled={isUnavailable}
                                  onClick={() => setSelectedTable(table)}
                                  className={`relative p-3 border rounded-2xl flex items-center gap-3 h-[90px] transition-all duration-300 ${
                                    isSelected 
                                      ? 'border-[#FF4B60] bg-[#FF4B60]/10 ring-2 ring-[#FF4B60]/20 scale-102 shadow-[0_0_15px_rgba(255,75,96,0.25)] z-20' 
                                      : isUnavailable 
                                        ? 'border-white/5 bg-white/[0.01] opacity-35 cursor-not-allowed pointer-events-none select-none z-10' 
                                        : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04] cursor-pointer z-10'
                                  }`}
                                >
                                  {/* Left: Interactive Mini Seating layout */}
                                  <div className="shrink-0 flex items-center justify-center">
                                    {renderTableLayout(table, isSelected, isUnavailable, isOccupied, isTooSmall)}
                                  </div>

                                  {/* Right: Table Metadata */}
                                  <div className="flex-1 flex flex-col items-start text-left h-full justify-between py-1 overflow-hidden">
                                    <div className="w-full flex justify-between items-center">
                                      <span className={`text-[11px] font-black tracking-wider uppercase ${isSelected ? 'text-[#FF4B60]' : 'text-white'}`}>
                                        {table.tableNumber}
                                      </span>
                                      <span className="text-[8px] bg-white/5 border border-white/10 px-1.5 py-0.2 rounded font-mono text-[#c2c2cb]">
                                        Cap {table.seatingCapacity}
                                      </span>
                                    </div>

                                    <div className="flex flex-col gap-0.5 w-full">
                                      <span className="text-[7px] text-[#a1a1aa] uppercase tracking-wider font-semibold truncate">
                                        {table.zoneName || 'Dining Room'}
                                      </span>
                                      {isOccupied ? (
                                        <span className="text-[8px] text-red-500 font-bold uppercase tracking-wider">Booked</span>
                                      ) : isTooSmall ? (
                                        <span className="text-[8px] text-red-500/80 font-bold uppercase tracking-wider truncate">Needs {guestsCount} Seats</span>
                                      ) : (
                                        <span className={`text-[8px] font-bold uppercase tracking-wider ${isSelected ? 'text-[#FF4B60]' : 'text-emerald-400'}`}>
                                          {isSelected ? 'Selected' : 'Available'}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    )}

                    {/* Map Seating Legend */}
                    <div className="bg-white/[0.01] border border-white/5 rounded-2xl px-4 py-2.5 mb-4 grid grid-cols-4 gap-1.5 text-center animate-fade-in shrink-0">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-3.5 h-3.5 rounded border bg-emerald-500/20 border-emerald-500/40" />
                        <span className="text-[7px] font-black text-[#a1a1aa] uppercase tracking-widest">Available</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-rose-500 to-amber-500 border border-white/10 flex items-center justify-center"><span className="w-1 h-1 rounded-full bg-[#fef3c7]" /></div>
                        <span className="text-[7px] font-black text-[#a1a1aa] uppercase tracking-widest">Booked</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-3.5 h-3.5 rounded border border-[#FF4B60] bg-[#FF4B60]/20 shadow-[0_0_6px_#FF4B60]" />
                        <span className="text-[7px] font-black text-[#a1a1aa] uppercase tracking-widest">Selected</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-3.5 h-3.5 rounded border border-white/5 bg-white/[0.01] opacity-35" />
                        <span className="text-[7px] font-black text-[#a1a1aa] uppercase tracking-widest">Too Small</span>
                      </div>
                    </div>

                    {selectedTable && (
                      <div className="mb-4 p-4 bg-red-950/20 border border-red-500/20 rounded-2xl text-left animate-fade-in flex gap-3 items-start">
                        <div>
                          <p className="text-[11px] text-[#c2c2cb] leading-relaxed">
                            Your selected table is <strong className="text-white">{selectedTable.tableNumber}</strong>. The cover charge of <strong className="text-[#FF4B60]">₹{guestsCount * 200}</strong> (₹200/person) is <strong className="text-white">100% redeemable against your food and drinks order!</strong> Simply order from our premium digital menu after reserving, and it will be auto-deducted!
                          </p>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!selectedTable}
                      onClick={() => setBookingStep(4)}
                      className="w-full h-12 bg-[#D72638] hover:bg-transparent hover:text-[#D72638] border border-[#D72638] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(215,38,56,0.25)] hover:shadow-[0_0_25px_rgba(215,38,56,0.35)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>Next: Enter Details</span>
                      <ArrowRight size={14} />
                    </button>
                  </motion.div>
                )}

                {/* STEP 4: DETAILS & PAYMENT */}
                {bookingStep === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col"
                  >
                    <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-3 table-modal-step-header">
                      <button className="bg-transparent border-none text-[#c2c2cb] hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer animate-fade-in table-step-back" onClick={() => setBookingStep(3)}>
                        <ArrowLeft size={12} />
                        <span>Change Table</span>
                      </button>
                      <span className="text-[10px] font-extrabold text-[#FF4B60] uppercase tracking-wider">
                        {selectedDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {selectedTimeSlot} · {selectedTable?.tableNumber}
                      </span>
                    </div>

                    <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-[#FF4B60] to-red-600 londrina-shadow-regular text-center mb-2 animate-fade-in">
                      CONTACT DETAILS
                    </h2>
                    <p className="text-xs text-[#a1a1aa] text-center mb-6">Enter details to secure your reservation</p>

                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#a1a1aa]">Your Name</label>
                        <input 
                          type="text"
                          required
                          value={bookingForm.name}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="What is your name?"
                          disabled={paying}
                          className="bg-white/[0.02] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/20 text-sm focus:outline-none focus:border-white/25 focus:bg-white/[0.05] transition-all"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#a1a1aa]">Your Number</label>
                        <input 
                          type="tel"
                          required
                          maxLength={10}
                          value={bookingForm.phone}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '');
                            setBookingForm(prev => ({ ...prev, phone: digits.slice(0, 10) }));
                          }}
                          placeholder="10-digit mobile number"
                          disabled={paying}
                          className="bg-white/[0.02] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/20 text-sm focus:outline-none focus:border-white/25 focus:bg-white/[0.05] transition-all"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-[#a1a1aa]">Special Requests (Optional)</label>
                        <textarea 
                          rows={2}
                          value={specialRequests}
                          onChange={(e) => setSpecialRequests(e.target.value)}
                          placeholder="Dietary requests, decorations, birthday setups..."
                          disabled={paying}
                          className="bg-white/[0.02] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/20 text-sm focus:outline-none focus:border-white/25 focus:bg-white/[0.05] transition-all resize-none font-sans"
                        />
                      </div>

                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 flex justify-between items-center animate-fade-in">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">COVER DEPOSIT (₹200 / person)</span>
                          <span className="text-[9px] text-[#c2c2cb]">{guestsCount} guests × ₹200 · Redeemable</span>
                        </div>
                        <span className="text-2xl font-black text-[#FF4B60] londrina-shadow-regular font-sans">₹{guestsCount * 200}</span>
                      </div>

                      {errorMsg && (
                        <div className="text-red-500 text-xs flex items-center gap-1.5 animate-fade-in">
                          <AlertCircle size={13} /> {errorMsg}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handlePayment}
                        disabled={paying || !bookingForm.name.trim() || bookingForm.phone.length !== 10}
                        className="w-full h-12 bg-[#D72638] hover:bg-transparent hover:text-[#D72638] border border-[#D72638] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(215,38,56,0.25)] hover:shadow-[0_0_25px_rgba(215,38,56,0.35)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {paying ? 'Processing Checkout...' : `Pay ₹${guestsCount * 200} & Confirm Seating`}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
