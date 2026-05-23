'use client';

import { useState, useEffect, use } from 'react';
import { motion } from 'framer-motion';
import { PartyPopper, ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import '../pvt_space.css';

const getShortId = (mongoId) => {
  if (!mongoId) return 'PL0000';
  const lastFourHex = mongoId.slice(-4);
  const num = parseInt(lastFourHex, 16);
  const code = (isNaN(num) ? 0 : num) % 9000 + 1000;
  return `PL${code}`;
};

export default function PrivateSpaceTicketPage({ params }) {
  const { id } = use(params);
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [confettiFired, setConfettiFired] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchReservation = async () => {
      try {
        const res = await fetch(`/api/reservations/${id}`);
        const data = await res.json();
        if (data.success) {
          setReservation(data.reservation);

          // Generate QR code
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

  // Fire confetti once on load
  useEffect(() => {
    if (reservation && !confettiFired) {
      setConfettiFired(true);
      confetti({
        particleCount: 180,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#D72638', '#5227FF', '#FFD700', '#10b829', '#ffffff'],
        zIndex: 9999
      });
    }
  }, [reservation, confettiFired]);

  const handleDownloadTicket = () => {
    if (!qrDataUrl || !reservation) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const width = 600;
    const height = 800;
    canvas.width = width;
    canvas.height = height;

    // Background
    ctx.fillStyle = '#0a080c';
    ctx.fillRect(0, 0, width, height);

    // Gold top accent line
    const topGrad = ctx.createLinearGradient(0, 0, width, 0);
    topGrad.addColorStop(0, '#D72638');
    topGrad.addColorStop(1, '#FFD700');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, 4);

    // Header
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MAGNET CLUB & RESTRO', width / 2, 50);

    // Title
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText('VIP CELEBRATION CONFIRMED', width / 2, 95);

    // Event type
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(reservation.eventType || 'Private Space', width / 2, 140);

    // Date
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText(
      new Date(reservation.date).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      }),
      width / 2, 170
    );

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 195);
    ctx.lineTo(width - 60, 195);
    ctx.stroke();

    // QR Code
    const qrImg = new Image();
    qrImg.onload = () => {
      const qrSize = 200;
      const qrX = (width - qrSize) / 2;
      const qrY = 220;

      // White background behind QR
      ctx.fillStyle = '#ffffff';
      const pad = 12;
      ctx.beginPath();
      ctx.roundRect(qrX - pad, qrY - pad, qrSize + pad * 2, qrSize + pad * 2, 12);
      ctx.fill();

      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

      // Ticket ID
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(getShortId(reservation._id), width / 2, qrY + qrSize + 50);

      ctx.fillStyle = '#71717a';
      ctx.font = '11px Arial, sans-serif';
      ctx.fillText('Scan pass code at Private Space Entry', width / 2, qrY + qrSize + 72);

      // Divider
      const detailsStartY = qrY + qrSize + 100;
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(60, detailsStartY - 15);
      ctx.lineTo(width - 60, detailsStartY - 15);
      ctx.stroke();

      // Details
      const details = [
        { label: 'NAME', value: reservation.name },
        { label: 'PHONE', value: reservation.phone },
        { label: 'TIME SLOT', value: reservation.timeSlot },
        { label: 'RATE', value: '₹1,000 / hr' },
      ];

      ctx.textAlign = 'left';
      details.forEach((d, i) => {
        const y = detailsStartY + i * 45;
        ctx.fillStyle = '#71717a';
        ctx.font = '600 10px Arial, sans-serif';
        ctx.fillText(d.label, 70, y);
        ctx.fillStyle = '#ffffff';
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText(d.value, 70, y + 20);
      });

      // Bottom accent
      const botGrad = ctx.createLinearGradient(0, height - 4, width, height - 4);
      botGrad.addColorStop(0, '#FFD700');
      botGrad.addColorStop(1, '#D72638');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, height - 4, width, 4);

      // Download
      const link = document.createElement('a');
      link.download = `Magnet-PVT-Space-${getShortId(reservation._id)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  if (loading) {
    return (
      <div className="pvt-space-page">
        <div className="pvt-hero-bg" />
        <div className="pvt-hero-grid" />
        <div className="pvt-hero-glow" />
        <div className="pvt-container ticket-page-container text-center">
          <div className="pvt-timeline-loading">
            <div className="pvt-spinner" />
            <span style={{ color: '#a1a1aa', fontSize: '0.85rem' }}>Loading your reservation...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="pvt-space-page">
        <div className="pvt-hero-bg" />
        <div className="pvt-hero-grid" />
        <div className="pvt-hero-glow" />
        <div className="pvt-container ticket-page-container text-center">
          <h2 style={{ color: '#D72638', fontSize: '1.5rem', marginBottom: '1rem' }}>Reservation Not Found</h2>
          <p style={{ color: '#a1a1aa', fontSize: '0.85rem', marginBottom: '2rem' }}>{error || 'This reservation does not exist.'}</p>
          <Link href="/Reservations" className="ticket-home-btn" style={{ display: 'inline-block' }}>
            Back to Reservations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pvt-space-page">
      <div className="pvt-hero-bg" />
      <div className="pvt-hero-grid" />
      <div className="pvt-hero-glow" />

      <div className="pvt-container ticket-page-container">
        <motion.div
          key="booking-success"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="pvt-success-wrap"
        >
          {/* Elegant Interactive Entry Ticket */}
          <div className="ticket-stub">
            <div className="ticket-stub-header">
           
              <h1 className="ticket-event-name text-gold-gradient">
                {reservation.eventType || 'Celebration'}
              </h1>
              <p className="ticket-event-date">
                {new Date(reservation.date).toLocaleDateString('en-US', {
                  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
                })}
              </p>
            </div>

            {/* QR Section */}
            <div className="ticket-qr-section">
              <div className="ticket-qr-wrapper">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="Ticket QR Code" />
                ) : (
                  <div style={{ width: 200, height: 200, background: '#111' }} />
                )}
              </div>
              <div className="ticket-id">{getShortId(reservation._id)}</div>
              <p className="ticket-scan-hint">Scan pass code at Private Space Entry</p>
            </div>

            {/* Reservation Details */}
            <div className="ticket-details">
              <div className="ticket-detail-item">
                <span className="ticket-detail-label">Name</span>
                <span className="ticket-detail-value">{reservation.name}</span>
              </div>
              <div className="ticket-detail-item">
                <span className="ticket-detail-label">Phone</span>
                <span className="ticket-detail-value">{reservation.phone}</span>
              </div>
              <div className="ticket-detail-item col-span-2">
                <span className="ticket-detail-label">Reserved Slot</span>
                <span className="ticket-detail-value text-gold-gradient">{reservation.timeSlot}</span>
              </div>
              <div className="ticket-detail-item">
                <span className="ticket-detail-label">Rate Info</span>
                <span className="ticket-detail-value text-emerald-400 font-bold">₹1,000 / hr</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="ticket-actions">
              <button
                onClick={handleDownloadTicket}
                className="ticket-download-btn"
              >
                <Download size={16} /> Download Ticket
              </button>
              <button 
                onClick={() => window.print()}
                className="ticket-home-btn"
              >
                <PartyPopper size={16} /> Print Entry Pass
              </button>
              <Link href="/Reservations" className="ticket-home-btn">
                Back to Reservations
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
