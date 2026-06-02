'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import QRCode from 'qrcode';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import './TicketConfirm.css';

export default function TicketConfirmPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const canvasRef = useRef(null);
  const downloadedRef = useRef(false);

  useEffect(() => {
    if (!id) return;
    fetchTicket();
  }, [id]);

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

    // Create a canvas with ticket info + QR
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 600;
    canvas.height = 820;

    // Background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, 600, 820);

    // Border
    ctx.strokeStyle = '#D72638';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 560, 780);

    // Title
    ctx.fillStyle = '#D72638';
    ctx.font = 'bold 28px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MAGNET CLUB & RESTRO', 300, 70);

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(40, 90);
    ctx.lineTo(560, 90);
    ctx.stroke();
    ctx.setLineDash([]);

    // Event Name
    ctx.fillStyle = '#F5F0E8';
    ctx.font = 'bold 22px "Space Grotesk", sans-serif';
    ctx.fillText(ticket.eventId?.name || 'Event', 300, 130);

    // Event Date + Time
    ctx.fillStyle = '#9A9590';
    ctx.font = '14px "Inter", sans-serif';
    const eventDate = (ticket.bookingDate || ticket.eventId?.date)
      ? new Date(ticket.bookingDate || ticket.eventId.date).toLocaleDateString('en-US', {
          weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
        })
      : '';
    ctx.fillText(`${eventDate} · ${ticket.eventId?.time || ''}`, 300, 160);

    // QR Code
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 175, 190, 250, 250);

      // Ticket ID
      ctx.fillStyle = '#D72638';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText(ticket.ticketId.toUpperCase(), 300, 480);

      // Divider
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(40, 510);
      ctx.lineTo(560, 510);
      ctx.stroke();
      ctx.setLineDash([]);

      // Details
      ctx.textAlign = 'left';
      ctx.fillStyle = '#5A5550';
      ctx.font = '10px "Space Grotesk", sans-serif';

      const details = [
        ['NAME', ticket.customerName],
        ['STAGS (MALE)', ticket.maleCount !== undefined ? ticket.maleCount : 'N/A'],
        ['GIRLS (FEMALE)', ticket.femaleCount !== undefined ? ticket.femaleCount : 'N/A'],
        ['TOTAL PEOPLE', `${ticket.numberOfPeople} ${ticket.numberOfPeople > 1 ? 'persons' : 'person'}`],
        ['AMOUNT PAID', `₹${ticket.totalAmount?.toLocaleString('en-IN')}`],
        ['VENUE', ticket.eventId?.venue || 'G.V Mall, Boring Road, Patna'],
      ];

      let y = 545;
      details.forEach(([label, value]) => {
        ctx.fillStyle = '#5A5550';
        ctx.font = '10px "Space Grotesk", sans-serif';
        ctx.fillText(label, 60, y);

        ctx.fillStyle = '#F5F0E8';
        ctx.font = '14px "Inter", sans-serif';
        ctx.fillText(String(value), 60, y + 20);
        y += 48; // Slightly tighter spacing for more rows
      });

      // Bottom text
      ctx.textAlign = 'center';
      ctx.fillStyle = '#5A5550';
      ctx.font = '10px "Inter", sans-serif';
      ctx.fillText('Present this QR code at the venue entrance', 300, 790);

      // Download
      const link = document.createElement('a');
      link.download = `magnet-ticket-${ticket.ticketId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = qrDataUrl;
  }, [qrDataUrl, ticket]);

  if (loading) {
    return (
      <div className="ticket-confirm-page">
        <div className="ticket-confirm-grid" />
        <div className="ticket-loading">
          <div className="ticket-loading-spinner" />
          <p>Loading your ticket...</p>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="ticket-confirm-page">
        <div className="ticket-confirm-grid" />
        <motion.div
          className="ticket-not-found"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div style={{ fontSize: '4rem', opacity: 0.3 }}>🎫</div>
          <h2>Ticket Not Found</h2>
          <p>{error || 'The ticket ID may be invalid or expired'}</p>
          <Link href="/Tickets" className="ticket-home-btn">
            Browse Events
          </Link>
        </motion.div>
      </div>
    );
  }

  const eventDate = (ticket.bookingDate || ticket.eventId?.date)
    ? new Date(ticket.bookingDate || ticket.eventId.date).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      })
    : '';

  return (
    <div className="ticket-confirm-page">
      <div className="ticket-confirm-grid" />

      <motion.div
        className={`ticket-stub ${ticket.status === 'used' ? 'used' : ''}`}
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {ticket.status === 'used' && <div className="used-watermark-overlay">USED</div>}
        {/* Header */}
        <div className="ticket-stub-header">
          {ticket.status === 'used' ? (
             <div style={{ color: '#ff4d4d', fontFamily: 'var(--font-heading)', letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: '0.9rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                Used
             </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              style={{ color: '#00ff88', fontFamily: 'var(--font-heading)', letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: '0.9rem', marginBottom: '1.5rem', textAlign: 'center', textShadow: '0 0 10px rgba(0, 255, 136, 0.5)' }}
            >
              Confirmed
            </motion.div>
          )}
          <h1 className="ticket-event-name text-gold-gradient">
            {ticket.eventId?.name || 'Event'}
          </h1>
          <p className="ticket-event-date">
            {eventDate} · {ticket.eventId?.time || ''}
          </p>
        </div>

        {/* QR Code */}
        <div className="ticket-qr-section">
          <motion.div
            className="ticket-qr-wrapper"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', damping: 15 }}
          >
            {qrDataUrl && (
              <img src={qrDataUrl} alt="Ticket QR Code" width={200} height={200} />
            )}
          </motion.div>
          <div className="ticket-id">{ticket.ticketId.toUpperCase()}</div>
          <p className="ticket-scan-hint">
            {ticket.status === 'used' ? 'This ticket has been scanned' : 'Show this QR at the entrance'}
          </p>
        </div>

        {/* Details */}
        <div className="ticket-details">
          <div className="ticket-detail-item">
            <span className="ticket-detail-label">Name</span>
            <span className="ticket-detail-value">{ticket.customerName}</span>
          </div>
          <div className="ticket-detail-item">
            <span className="ticket-detail-label">Stags (M)</span>
            <span className="ticket-detail-value">{ticket.maleCount !== undefined ? ticket.maleCount : 'N/A'}</span>
          </div>
          <div className="ticket-detail-item">
            <span className="ticket-detail-label">Girls (F)</span>
            <span className="ticket-detail-value">{ticket.femaleCount !== undefined ? ticket.femaleCount : 'N/A'}</span>
          </div>
          <div className="ticket-detail-item">
            <span className="ticket-detail-label">Total People</span>
            <span className="ticket-detail-value">
              {ticket.numberOfPeople} {ticket.numberOfPeople > 1 ? 'persons' : 'person'}
            </span>
          </div>
          <div className="ticket-detail-item">
            <span className="ticket-detail-label">Amount Paid</span>
            <span className="ticket-detail-value amount">₹{ticket.totalAmount?.toLocaleString('en-IN')}</span>
          </div>
          <div className="ticket-detail-item">
            <span className="ticket-detail-label">Venue</span>
            <span className="ticket-detail-value">{ticket.eventId?.venue || 'G.V Mall, Boring Road'}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="ticket-actions">
          <button 
            className="ticket-download-btn" 
            onClick={handleDownload}
            disabled={ticket.status === 'used'}
            style={ticket.status === 'used' ? { opacity: 0.3, cursor: 'not-allowed', filter: 'grayscale(1)' } : {}}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {ticket.status === 'used' ? 'Ticket Used' : 'Download Ticket'}
          </button>
          <Link href="/Tickets" className="ticket-home-btn">
            Browse More Events
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
