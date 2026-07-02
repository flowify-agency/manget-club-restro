'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import QRCode from 'qrcode';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { 
  Download, 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Users, 
  Sparkles, 
  User, 
  Phone,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function TicketConfirmPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const downloadedRef = useRef(false);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/tickets/${id}`);
      const data = await res.json();
      if (data.success) {
        setTicket(data.ticket);
        generateQR(data.ticket.ticketId);
      } else {
        setError(data.error || 'Ticket not found');
      }
    } catch (err) {
      setError('Failed to load ticket');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchTicket();
  }, [id]);

  const generateQR = async (ticketId) => {
    try {
      const url = await QRCode.toDataURL(ticketId, {
        width: 400,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      });
      setQrDataUrl(url);
    } catch (err) {
      console.error('QR generation failed:', err);
    }
  };

  useEffect(() => {
    if (ticket && qrDataUrl && !downloadedRef.current) {
      downloadedRef.current = true;
      
      const downloadKey = `ticket-downloaded-${id}`;
      const alreadyDownloaded = localStorage.getItem(downloadKey);
      
      if (!alreadyDownloaded) {
        localStorage.setItem(downloadKey, 'true');
        
        // Fire confetti
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#D72638', '#5227FF', '#FFD700', '#ffffff'],
          zIndex: 1000
        });

        // Auto download ticket
        handleDownload();
      }
    }
  }, [ticket, qrDataUrl, id]);

  const handleDownload = useCallback(() => {
    if (!qrDataUrl || !ticket) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 600;
    canvas.height = 840;

    // Background
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 600, 840);

    // Border
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, 552, 792);

    // Brand Label
    ctx.fillStyle = '#71717a';
    ctx.font = 'bold 12px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MAGNET CLUB & RESTRO', 300, 64);

    // Event Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'black 28px "Space Grotesk", sans-serif';
    ctx.fillText((ticket.eventId?.name || 'Event').toUpperCase(), 300, 114);

    // Event Date + Time
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 14px "Space Grotesk", sans-serif';
    const eventDate = (ticket.bookingDate || ticket.eventId?.date)
      ? new Date(ticket.bookingDate || ticket.eventId.date).toLocaleDateString('en-US', {
          weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
        })
      : '';
    ctx.fillText(`${eventDate} · ${ticket.eventId?.time || ''}`, 300, 150);

    // QR Image draw
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 175, 194, 250, 250);

      // Ticket ID serial
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText(`PASS ID: #${ticket.ticketId.toUpperCase()}`, 300, 484);

      // Divider line
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(48, 514);
      ctx.lineTo(552, 514);
      ctx.stroke();

      // Details rendering
      const details = [
        ['NAME', ticket.customerName],
        ['STAGS (MALE)', ticket.maleCount !== undefined ? ticket.maleCount : 'N/A'],
        ['GIRLS (FEMALE)', ticket.femaleCount !== undefined ? ticket.femaleCount : 'N/A'],
        ['TOTAL GUESTS', `${ticket.numberOfPeople} Guest(s)`],
        ['AMOUNT PAID', `₹${ticket.totalAmount?.toLocaleString('en-IN')}`],
        ['VENUE', ticket.eventId?.venue || 'G.V Mall, Boring Road, Patna'],
      ];

      ctx.textAlign = 'left';
      let y = 548;
      details.forEach(([label, value]) => {
        // Label
        ctx.fillStyle = '#71717a';
        ctx.font = 'bold 10px "Space Grotesk", sans-serif';
        ctx.fillText(label, 72, y);

        // Value
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px "Space Grotesk", sans-serif';
        ctx.fillText(String(value), 72, y + 20);
        y += 44;
      });

      // Present hint
      ctx.textAlign = 'center';
      ctx.fillStyle = '#52525b';
      ctx.font = '10px "Space Grotesk", sans-serif';
      ctx.fillText('PRESENT THIS QR PASS AT THE CLUB ENTRANCE', 300, 810);

      // Trigger download
      const link = document.createElement('a');
      link.download = `magnet-ticket-${ticket.ticketId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = qrDataUrl;
  }, [qrDataUrl, ticket]);

  if (loading) {
    return (
      <div className="min-height-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-zinc-400">
        <div className="w-8 h-8 border-2 border-t-transparent border-red-500 rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-semibold tracking-wider uppercase">Loading Ticket Pass...</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-height-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-full text-red-500 mb-6">
          <AlertTriangle size={36} />
        </div>
        <h2 className="text-xl font-black text-white uppercase tracking-wider mb-2">Ticket Not Found</h2>
        <p className="text-zinc-500 text-sm max-w-xs mb-8">{error || 'The ticket ID may be invalid or expired'}</p>
        <Link href="/Tickets" className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all duration-300">
          Browse Events
        </Link>
      </div>
    );
  }

  const eventDate = (ticket.bookingDate || ticket.eventId?.date)
    ? new Date(ticket.bookingDate || ticket.eventId.date).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      })
    : '';

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background design glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-red-900/10 blur-[100px] pointer-events-none rounded-full" />
      
      <motion.div
        className="relative w-full max-w-md bg-zinc-900/90 border border-zinc-800/80 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden z-10"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Status Indicator */}
        <div className="flex justify-center mb-6">
          {ticket.status === 'used' ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-zinc-800 border border-zinc-700 rounded-full text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
              Used Pass
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-emerald-950/40 border border-emerald-900/50 rounded-full text-[10px] font-bold text-emerald-400 uppercase tracking-widest shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Active Entry Pass
            </div>
          )}
        </div>

        {/* Card Header Info */}
        <div className="text-center pb-6 border-b border-zinc-800 mb-6">
          <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase block">
            Magnet Club & Restro
          </span>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-wide text-white mt-3 font-heading leading-tight">
            {ticket.eventId?.name || 'Event Pass'}
          </h1>
          <p className="text-red-500 font-bold uppercase tracking-wider text-[11px] mt-2 flex items-center justify-center gap-1">
            <Calendar size={12} className="opacity-80" />
            {eventDate} · {ticket.eventId?.time || ''}
          </p>
        </div>

        {/* QR Code Frame */}
        <div className="flex flex-col items-center gap-4 mb-6">
          <motion.div
            className={`bg-white p-4 rounded-2xl shadow-lg border border-zinc-800 ${ticket.status === 'used' ? 'opacity-30' : ''}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
          >
            {qrDataUrl && (
              <img src={qrDataUrl} alt="Ticket QR Code" className="w-[180px] h-[180px] md:w-[200px] md:h-[200px] rounded-lg" />
            )}
          </motion.div>
          <div className="font-mono text-xs font-bold text-red-500 tracking-[0.2em] bg-red-950/20 border border-red-900/30 px-3.5 py-1.5 rounded-lg uppercase">
            PASS ID: #{ticket.ticketId.toUpperCase()}
          </div>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
            {ticket.status === 'used' ? 'This ticket has already been verified' : 'Present this QR pass at entrance'}
          </p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-left border-t border-zinc-800 pt-6">
          <div>
            <span className="text-[9px] font-bold text-zinc-500 tracking-wider uppercase block">Guest Name</span>
            <span className="text-sm font-semibold text-white mt-1 block truncate">{ticket.customerName}</span>
          </div>

          <div>
            <span className="text-[9px] font-bold text-zinc-500 tracking-wider uppercase block">Pass Breakdown</span>
            <span className="text-sm font-semibold text-white mt-1 block">
              🤵 {ticket.maleCount} Stag · 👩 {ticket.femaleCount} Girl
            </span>
          </div>

          <div>
            <span className="text-[9px] font-bold text-zinc-500 tracking-wider uppercase block">Total Guests</span>
            <span className="text-sm font-semibold text-white mt-1 block">
              {ticket.numberOfPeople} Guest{ticket.numberOfPeople > 1 ? 's' : ''}
            </span>
          </div>

          <div>
            <span className="text-[9px] font-bold text-zinc-500 tracking-wider uppercase block">Amount Paid</span>
            <span className="text-sm font-black text-red-500 mt-1 block">₹{ticket.totalAmount?.toLocaleString('en-IN')}</span>
          </div>

          <div className="col-span-2">
            <span className="text-[9px] font-bold text-zinc-500 tracking-wider uppercase block">Club Venue</span>
            <span className="text-xs font-semibold text-zinc-300 mt-1 block flex items-center gap-1">
              <MapPin size={11} className="text-red-500" />
              {ticket.eventId?.venue || 'G.V Mall, Boring Road, Patna'}
            </span>
          </div>
        </div>

        {/* Actions Button Panel */}
        <div className="flex flex-col gap-3 mt-8">
          <button 
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/10 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
            onClick={handleDownload}
            disabled={ticket.status === 'used'}
          >
            <Download size={14} />
            {ticket.status === 'used' ? 'Ticket Pass Used' : 'Download Pass Image'}
          </button>
          
          <Link href="/Tickets" className="flex items-center justify-center w-full py-3.5 bg-transparent border border-zinc-800 hover:border-zinc-700 text-zinc-500 hover:text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 active:scale-[0.98] text-center">
            <ArrowLeft size={14} className="mr-1" />
            Browse Events
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
