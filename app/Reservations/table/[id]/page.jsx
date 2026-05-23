'use client';

import { useState, useEffect, use, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, PartyPopper, Calendar, Clock, Users, MapPin, Check } from 'lucide-react';
import Link from 'next/link';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';

const getShortId = (mongoId) => {
  if (!mongoId) return 'TB0000';
  const lastFourHex = mongoId.slice(-4);
  const num = parseInt(lastFourHex, 16);
  const code = (isNaN(num) ? 0 : num) % 9000 + 1000;
  return `TB${code}`;
};

const formatZoneName = (name) => {
  if (!name) return 'MAIN DINING AREA';
  const lower = name.toLowerCase();
  if (lower.includes('vip')) return 'VIP LOUNGE';
  if (lower.includes('dine') || lower.includes('dining')) return 'MAIN DINING ROOM';
  if (lower.includes('roof') || lower.includes('sky')) return 'ROOFTOP SKY LAWNS';
  if (lower.includes('smok') || lower.includes('garden')) return 'PREMIUM TERRACE';
  return name.toUpperCase();
};

export default function TableTicketPage({ params }) {
  const { id } = use(params);
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [confettiFired, setConfettiFired] = useState(false);
  const autoDownloadedRef = useRef(false);

  useEffect(() => {
    if (!id) return;

    const fetchReservation = async () => {
      try {
        const res = await fetch(`/api/reservations/${id}`);
        const data = await res.json();
        if (data.success) {
          setReservation(data.reservation);

          // Generate QR code pointing to reservation id
          try {
            const qrUrl = await QRCode.toDataURL(data.reservation._id, {
              width: 400,
              margin: 2,
              color: { dark: '#000000', light: '#ffffff' },
              errorCorrectionLevel: 'H'
            });
            setQrDataUrl(qrUrl);
          } catch (qrErr) {
            console.error('QR code generation failed:', qrErr);
          }
        } else {
          setError(data.error || 'Reservation not found');
        }
      } catch (err) {
        console.error('Fetch reservation error:', err);
        setError('Failed to load reservation. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchReservation();
  }, [id]);

  // Fire canvas confetti once upon successful loading
  useEffect(() => {
    if (reservation && !confettiFired) {
      setConfettiFired(true);
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#D72638', '#5227FF', '#FF4B60', '#10b829', '#ffffff'],
        zIndex: 9999
      });
    }
  }, [reservation, confettiFired]);

  const handleDownloadTicket = () => {
    if (!qrDataUrl || !reservation) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const width = 600;
    const height = 850;
    canvas.width = width;
    canvas.height = height;

    // Background Color
    ctx.fillStyle = '#0a080c';
    ctx.fillRect(0, 0, width, height);

    // Lighter brand red to deep brand red top accent gradient bar
    const topGrad = ctx.createLinearGradient(0, 0, width, 0);
    topGrad.addColorStop(0, '#FF4B60');
    topGrad.addColorStop(1, '#D72638');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, 5);

    // Brand Name
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MAGNET CLUB & RESTRO', width / 2, 50);

    // Title
    ctx.fillStyle = '#FF4B60';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('TABLE RESERVATION CONFIRMED', width / 2, 95);

    // Zone
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(formatZoneName(reservation.zoneName), width / 2, 140);

    // Date
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText(
      new Date(reservation.date).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      }),
      width / 2, 172
    );

    // Separation dashed line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 195);
    ctx.lineTo(width - 60, 195);
    ctx.stroke();

    // QR Code Drawing
    const qrImg = new Image();
    qrImg.onload = () => {
      const qrSize = 190;
      const qrX = (width - qrSize) / 2;
      const qrY = 220;

      // QR Code white backdrop container
      ctx.fillStyle = '#ffffff';
      const pad = 12;
      ctx.beginPath();
      ctx.roundRect(qrX - pad, qrY - pad, qrSize + pad * 2, qrSize + pad * 2, 12);
      ctx.fill();

      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

      // Unique ticket Short ID
      ctx.fillStyle = '#FF4B60';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(getShortId(reservation._id), width / 2, qrY + qrSize + 50);

      // Scannability hint text
      ctx.fillStyle = '#71717a';
      ctx.font = '11px Arial, sans-serif';
      ctx.fillText('Scan pass code at Reception Desk', width / 2, qrY + qrSize + 72);

      // Separation line
      const detailsStartY = qrY + qrSize + 100;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(60, detailsStartY - 15);
      ctx.lineTo(width - 60, detailsStartY - 15);
      ctx.stroke();

      // Details Columns (8 columns total)
      const details = [
        { label: 'GUEST NAME', value: reservation.name },
        { label: 'PHONE NUMBER', value: reservation.phone },
        { label: 'RESERVED TIME', value: reservation.timeSlot },
        { label: 'ASSIGNED TABLE', value: reservation.tableNumber || 'Auto-Assigned' },
        { label: 'GUESTS COUNT', value: `${reservation.guestsCount} People` },
        { label: 'AMOUNT PAID', value: `₹${reservation.guestsCount * 200} Paid via Razorpay` },
        { label: 'OCCASION TAG', value: reservation.eventType || 'Casual Dining' },
        { label: 'RESERVATION STATUS', value: reservation.status.toUpperCase() },
      ];

      ctx.textAlign = 'left';
      details.forEach((d, i) => {
        const x = i % 2 === 0 ? 80 : 330;
        const y = detailsStartY + Math.floor(i / 2) * 55;
        
        ctx.fillStyle = '#71717a';
        ctx.font = '600 10px Arial, sans-serif';
        ctx.fillText(d.label, x, y);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText(d.value, x, y + 20);
      });

      // Bottom accent gradient bar
      const botGrad = ctx.createLinearGradient(0, height - 5, width, height - 5);
      botGrad.addColorStop(0, '#FF4B60');
      botGrad.addColorStop(1, '#D72638');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, height - 5, width, 5);

      // Trigger automatic file download link
      const link = document.createElement('a');
      link.download = `Magnet-Table-Pass-${getShortId(reservation._id)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  // Auto-download reservation ticket pass once resolved
  useEffect(() => {
    if (reservation && qrDataUrl && !autoDownloadedRef.current) {
      autoDownloadedRef.current = true;
      const timer = setTimeout(() => {
        handleDownloadTicket();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [reservation, qrDataUrl]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030303] text-white relative overflow-x-hidden font-sans flex flex-col items-center justify-center py-20 px-4">
        <div className="absolute inset-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#150d1a_0%,#030303_70%)] pointer-events-none z-0" />
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(215,38,56,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(215,38,56,0.3)_1px,transparent_1px)] bg-[size:80px_80px] pointer-events-none z-0" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_25%,rgba(215,38,56,0.08)_0%,transparent_40%),radial-gradient(circle_at_90%_75%,rgba(155,89,240,0.06)_0%,transparent_45%)] pointer-events-none z-0" />
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-10 h-10 border-2 border-white/10 border-t-red-600 rounded-full animate-spin mb-6" />
          <span className="text-xs font-bold tracking-widest text-[#a1a1aa] uppercase animate-pulse">Generating your table booking pass...</span>
        </div>
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="min-h-screen bg-[#030303] text-white relative overflow-x-hidden font-sans flex flex-col items-center justify-center py-20 px-4">
        <div className="absolute inset-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#150d1a_0%,#030303_70%)] pointer-events-none z-0" />
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(215,38,56,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(215,38,56,0.3)_1px,transparent_1px)] bg-[size:80px_80px] pointer-events-none z-0" />
        
        <div className="relative z-10 flex flex-col items-center text-center px-4">
          <h2 className="text-2xl font-black tracking-widest text-red-600 uppercase mb-3">Booking Not Found</h2>
          <p className="text-sm text-[#a1a1aa] mb-8">{error || 'This reservation ticket does not exist.'}</p>
          <Link href="/Reservations" className="bg-white/5 border border-white/10 hover:bg-white/15 text-white py-3.5 px-8 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300">
            Back to Reservations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030303] text-white relative overflow-x-hidden font-sans flex flex-col items-center justify-center py-8 sm:py-16 md:py-20 px-4">
      {/* Background Grids & Glows */}
      <div className="absolute inset-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#150d1a_0%,#030303_70%)] pointer-events-none z-0" />
      <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(215,38,56,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(215,38,56,0.3)_1px,transparent_1px)] bg-[size:80px_80px] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_25%,rgba(215,38,56,0.08)_0%,transparent_40%),radial-gradient(circle_at_90%_75%,rgba(155,89,240,0.06)_0%,transparent_45%)] pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-[360px] sm:max-w-[440px] md:max-w-[500px]">
        <motion.div
          key="booking-success"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center w-full"
        >
          <p className="text-[10px] sm:text-xs md:text-sm text-[#a1a1aa] max-w-[400px] mb-6 sm:mb-8 leading-relaxed">
            Your dining table has been successfully reserved. Scan your pass code upon arrival.
          </p>

          {/* Elegant Ticket Stub Card */}
          <div className="w-full bg-gradient-to-br from-[#19141e]/85 to-[#0a080c]/95 border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl mb-6 md:mb-8 flex flex-col items-center relative">
            {/* Corner Ticket Cutouts */}
            <div className="absolute top-[32%] -left-[12px] w-6 h-6 rounded-full bg-[#030303] border border-white/10 shadow-[inset_-4px_0_6px_rgba(0,0,0,0.8)] z-20" />
            <div className="absolute top-[32%] -right-[12px] w-6 h-6 rounded-full bg-[#030303] border border-white/10 shadow-[inset_4px_0_6px_rgba(0,0,0,0.8)] z-20" />

            <div className="w-full p-5 sm:p-6 md:p-8 border-b-2 border-dashed border-white/15 flex flex-col items-center gap-2 sm:gap-3">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-emerald-500/10 border border-emerald-500/35 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-widest text-emerald-400 uppercase shadow-[0_0_15px_rgba(16,184,41,0.1)]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                TABLE RESERVED
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black leading-none tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-500 to-red-600 uppercase mt-1.5 sm:mt-2">
                {formatZoneName(reservation.zoneName)}
              </h1>
              <p className="text-[9px] sm:text-[10px] font-bold tracking-[0.2em] text-[#a1a1aa] uppercase mt-0.5 sm:mt-1">
                {new Date(reservation.date).toLocaleDateString('en-US', {
                  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
                })}
              </p>
            </div>

            {/* QR Scanner Block */}
            <div className="w-full p-5 sm:p-6 md:p-8 flex flex-col items-center gap-2.5 sm:gap-4 bg-white/[0.01]">
              <div className="w-32 h-32 sm:w-36 sm:h-36 md:w-44 md:h-44 bg-white p-2.5 sm:p-3 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-transform hover:scale-105 duration-300">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="Reservation QR Code" className="w-full h-full" />
                ) : (
                  <div className="w-full h-full bg-zinc-900 animate-pulse rounded-lg" />
                )}
              </div>
              <div className="text-lg sm:text-xl md:text-2xl font-black tracking-[0.2em] text-[#FF4B60] uppercase mt-1 sm:mt-2">
                {getShortId(reservation._id)}
              </div>
              <p className="text-[9px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Scan pass code at Reception Desk</p>
            </div>

            {/* Ticket parameters */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 w-full px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6 text-left border-t border-white/5 bg-white/[0.005]">
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Guest Name</span>
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide">{reservation.name}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Phone Number</span>
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide">{reservation.phone}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Time Slot</span>
                <span className="text-xs sm:text-sm font-bold text-[#FF4B60] tracking-wide">{reservation.timeSlot}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Assigned Seating</span>
                <span className="text-xs sm:text-sm font-bold text-emerald-400 tracking-wide">{reservation.tableNumber || 'Auto-Assigned'}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Guests Count</span>
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide">{reservation.guestsCount} People</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Amount Paid</span>
                <span className="text-[10px] sm:text-xs md:text-sm font-bold text-[#FF4B60] tracking-wide">₹{reservation.guestsCount * 200}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Occasion Tag</span>
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide">{reservation.eventType || 'Casual Dining'}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest text-[#71717a] uppercase">Status</span>
                <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-emerald-400">{reservation.status}</span>
              </div>
            </div>

            {/* Print/Download actions */}
            <div className="w-full px-5 pb-6 sm:px-8 sm:pb-8 flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={handleDownloadTicket}
                className="flex-1 bg-white text-black hover:bg-zinc-200 py-2.5 sm:py-3.5 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] shadow-[0_4px_20px_rgba(255,255,255,0.05)] cursor-pointer"
              >
                <Download size={14} strokeWidth={2.5} /> Download Pass
              </button>
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-black/40 border border-white/10 hover:bg-white/5 py-2.5 sm:py-3.5 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] text-[#a1a1aa] hover:text-white cursor-pointer"
              >
                <PartyPopper size={14} /> Print Pass
              </button>
            </div>
          </div>

          <Link href="/Reservations" className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#a1a1aa] hover:text-white transition-all duration-300 hover:translate-x-[-4px] cursor-pointer">
            <ArrowLeft size={12} /> Back to Reservations
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
