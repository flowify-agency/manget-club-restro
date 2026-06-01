'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import './Contact.css';

// ─── UPDATE THESE ───────────────────────────────────────────────
const WHATSAPP_NUMBER = '919241221332'; // country code + number, no + or spaces
const LOCATION_ADDRESS = 'Ground Floor, G V Mall, Boring Rd, Patna, Bihar 800001';
const LOCATION_MAP_LINK = 'https://www.google.com/maps/place/Magnet+Club+%26+Restro/@25.612666,85.1159464,17z/data=!4m6!3m5!1s0x39ed5913100d23eb:0xc2f9ed6a3d619331!8m2!3d25.612666!4d85.1185213';
const PHONE_NUMBER = '+91 92412 21332';
const PHONE_HREF = 'tel:+919241221332';
// ────────────────────────────────────────────────────────────────

export default function ContactClient() {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    if (!message.trim()) return;
    const encoded = encodeURIComponent(message.trim());
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
    window.open(url, '_blank');
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSend();
    }
  };

  const quickMessages = [
    'Hi! I want to book your cafe for a private party 🎉',
    "I'd like to reserve a table for a group event",
    'Can you share your packages for corporate events?',
    'I want to know about DJ night bookings',
  ];

  return (
    <>
      <div className="contact-page">
        {/* Hero */}
        <div className="contact-hero">
          <Image 
            src="/imgs/dark-map-boring-rd.webp" 
            alt="Map showing location of Magnet Club & Restro on Boring Road, Patna" 
            fill
            className="contact-hero-bg object-cover" 
            priority
          />
          <div className="contact-hero-grid" />
          <div className="contact-hero-glow" />
          <motion.div
            className="contact-hero-inner"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="contact-hero-eyebrow">
              <span className="eyebrow-line" />
              Get In Touch
              <span className="eyebrow-line" />
            </span>
            <h1 className="contact-hero-title londrina-shadow-regular text-gold-gradient">
              CONTACT
            </h1>
            <p className="contact-hero-sub">
              Reserve your experience · Book a private event · Say hello
            </p>
          </motion.div>
        </div>

        {/* Content */}
        <div className="contact-content">

          {/* Left — Info cards */}
          <motion.div
            className="contact-info"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
          >
            {/* Location */}
            <div className="info-card">
              <div className="info-card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div className="info-card-body">
                <span className="info-card-label">Location</span>
                <p className="info-card-value">{LOCATION_ADDRESS}</p>
                <a
                  href={LOCATION_MAP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="info-card-link"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>

            {/* Phone */}
            <div className="info-card">
              <div className="info-card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92v2z"/>
                </svg>
              </div>
              <div className="info-card-body">
                <span className="info-card-label">Phone / WhatsApp</span>
                <a href={PHONE_HREF} className="info-card-value info-card-phone">
                  {PHONE_NUMBER}
                </a>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="info-card-link"
                >
                  Chat on WhatsApp →
                </a>
              </div>
            </div>

            {/* Hours */}
            <div className="info-card">
              <div className="info-card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12,6 12,12 16,14"/>
                </svg>
              </div>
              <div className="info-card-body" style={{ flex: 1 }}>
                <span className="info-card-label">Opening Hours</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                    <div key={day} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-primary)' }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>{day}</span>
                      <span>11:00 AM – 10:00 PM</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right — WhatsApp message box */}
          <motion.div
            className="contact-form-wrap"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
          >
            <div className="contact-form-card">
              <div className="form-card-header">
                <div className="whatsapp-badge">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.115.549 4.103 1.508 5.834L0 24l6.335-1.493A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.003-1.368l-.36-.213-3.76.886.904-3.658-.234-.376A9.818 9.818 0 0112 2.182c5.42 0 9.818 4.398 9.818 9.818 0 5.42-4.398 9.818-9.818 9.818z"/>
                  </svg>
                  Send via WhatsApp
                </div>
                <p className="form-card-sub">
                  Type your message below and we'll open WhatsApp for you instantly.
                </p>
              </div>

              {/* Quick message pills */}
              <div className="quick-messages">
                <span className="quick-label">Quick picks:</span>
                <div className="quick-pills">
                  {quickMessages.map((q, i) => (
                    <button
                      key={i}
                      className="quick-pill"
                      onClick={() => setMessage(q)}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Textarea */}
              <div className="message-wrap">
                <textarea
                  className="message-input"
                  placeholder="Hi! I want to book your cafe for a private party on Saturday..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={5}
                />
                <span className="message-hint">Ctrl + Enter to send</span>
              </div>

              {/* Send button */}
              <button
                className={`send-btn ${sent ? 'sent' : ''}`}
                onClick={handleSend}
                disabled={!message.trim()}
              >
                {sent ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20,6 9,17 4,12"/>
                    </svg>
                    Opening WhatsApp…
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.115.549 4.103 1.508 5.834L0 24l6.335-1.493A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.003-1.368l-.36-.213-3.76.886.904-3.658-.234-.376A9.818 9.818 0 0112 2.182c5.42 0 9.818 4.398 9.818 9.818 0 5.42-4.398 9.818-9.818 9.818z"/>
                    </svg>
                    Send on WhatsApp
                  </>
                )}
              </button>

              <p className="send-note">
                You'll be redirected to WhatsApp with your message pre-filled — just hit send!
              </p>
            </div>
          </motion.div>

        </div>

        {/* Map embed strip */}
        <motion.div
          className="contact-map"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
        >
          <iframe
            src="https://www.google.com/maps?q=Magnet+Club+%26+Restro,+G+V+Mall,+Boring+Rd,+Patna,+Bihar&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Magnet Club & Restro Location"
          />
          <div className="map-overlay">
            <a
              href={LOCATION_MAP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="map-open-btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              Open Full Map
            </a>
          </div>
        </motion.div>

      </div>
    </>
  );
}
