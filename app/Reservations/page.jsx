'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, Clock, Sparkles, MapPin, Check, ArrowRight, Music, ShieldCheck, Mail, Phone, User, Utensils, PartyPopper, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import './Reservations.css';
import '../Order/Order.css';

export default function ReservationsPage() {
  const [bookingType, setBookingType] = useState(null); // null, 'table', or 'private_space'
  const [underConstruction, setUnderConstruction] = useState(false);
  
  // Database States
  const [dbZones, setDbZones] = useState([]);
  const [dbTables, setDbTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    date: '',
    timeSlot: '7:30 PM',
    guestsCount: 2,
    zoneName: 'VIP Lounge',
    eventType: 'Birthday Party',
    specialRequests: ''
  });

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Zones & Tables from Database
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [zonesRes, tablesRes] = await Promise.all([
          fetch('/api/zones'),
          fetch('/api/tables')
        ]);
        const zonesData = await zonesRes.json();
        const tablesData = await tablesRes.json();
        if (zonesData.success && zonesData.data.length > 0) {
          setDbZones(zonesData.data);
          // Set the first database zone as active by default
          setFormData(prev => ({ ...prev, zoneName: zonesData.data[0].name }));
        }
        if (tablesData.success) {
          setDbTables(tablesData.data);
        }
      } catch (err) {
        console.error('Error fetching database zones/tables:', err);
      }
    };
    fetchData();
  }, []);

  const timeSlots = [
    '12:00 PM', '1:30 PM', '3:00 PM', // Lunch
    '6:00 PM', '7:30 PM', '9:00 PM', '10:30 PM' // Dinner/Nightlife
  ];

  const fallbackZones = [
    { name: 'VIP Lounge', desc: 'Sleek neon glow, DJ views, premium drinks', label: '⭐ VIP' },
    { name: 'Dining Room', desc: 'Elegant dining environment for family & dates', label: '🍽️ Dining' },
    { name: 'Rooftop Terrace', desc: 'Dine under Patna stars with gorgeous sky views', label: '🌌 Rooftop' },
    { name: 'Smoking Area', desc: 'Secluded outdoor garden with warm lighting', label: '🍃 Garden' }
  ];

  const getZoneLabel = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('vip')) return '⭐ VIP';
    if (lower.includes('dine') || lower.includes('dining')) return '🍽️ Dining';
    if (lower.includes('roof') || lower.includes('sky')) return '🌌 Rooftop';
    if (lower.includes('smok') || lower.includes('garden')) return '🍃 Garden';
    return '🥂 Club';
  };

  const getZoneDesc = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('vip')) return 'Sleek neon glow, DJ views, premium drinks';
    if (lower.includes('dine') || lower.includes('dining')) return 'Elegant dining environment for family & dates';
    if (lower.includes('roof') || lower.includes('sky')) return 'Dine under Patna stars with gorgeous sky views';
    if (lower.includes('smok') || lower.includes('garden')) return 'Secluded outdoor space with warm lighting';
    return 'Premium exclusive seating area';
  };

  const eventTypes = [
    'Birthday Party 🎉',
    'Corporate Event 💼',
    'Anniversary / Date Night 💖',
    'Club VIP Night / Private DJ 🎧',
    'Social Gathering 🥂'
  ];

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelectZone = (zoneName) => {
    setFormData(prev => ({ ...prev, zoneName }));
    setSelectedTable(null); // Reset table selection on zone change
  };

  const handleSelectTime = (timeSlot) => {
    setFormData(prev => ({ ...prev, timeSlot }));
  };

  const handleSelectEvent = (eventType) => {
    setFormData(prev => ({ ...prev, eventType }));
  };

  const handleGuestChange = (change) => {
    setFormData(prev => {
      const minGuests = bookingType === 'table' ? 1 : 10;
      const maxGuests = bookingType === 'table' ? 20 : 250;
      const newVal = prev.guestsCount + change;
      if (newVal >= minGuests && newVal <= maxGuests) {
        return { ...prev, guestsCount: newVal };
      }
      return prev;
    });
  };

  const handleTypeChange = (type) => {
    setBookingType(type);
    setSelectedTable(null); // Reset selected table
    setUnderConstruction(true);
    setFormData(prev => ({
      ...prev,
      guestsCount: type === 'table' ? 2 : 15
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingType,
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          date: formData.date,
          timeSlot: formData.timeSlot,
          guestsCount: formData.guestsCount,
          zoneName: bookingType === 'table' ? formData.zoneName : null,
          tableNumber: bookingType === 'table' ? (selectedTable ? selectedTable.tableNumber : `T-${Math.floor(Math.random() * 20) + 1}`) : null,
          eventType: bookingType === 'private_space' ? formData.eventType : null,
          specialRequests: formData.specialRequests,
          referredBy: (typeof window !== 'undefined' && sessionStorage.getItem('booking_referred_by')) || null
        })
      });

      const data = await res.json();
      if (data.success) {
        setSuccessData(data.reservation);
      } else {
        setErrorMsg(data.error || 'Failed to complete reservation. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const activeZones = dbZones.length > 0 ? dbZones.map(z => ({
    name: z.name,
    label: getZoneLabel(z.name),
    desc: getZoneDesc(z.name)
  })) : fallbackZones;

  if (underConstruction) {
    return (
      <div className="order-minimal-page">
        <button 
          onClick={() => {
            setUnderConstruction(false);
            setBookingType(null);
          }} 
          className="minimal-back-btn" 
          style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <div className="order-minimal-bg" />
        
        <motion.div 
          className="order-minimal-container"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: '600px', width: '90%', textAlign: 'center' }}
        >
          <div style={{
            width: '100%',
            borderRadius: '32px',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
            background: 'rgba(255, 255, 255, 0.01)',
            backdropFilter: 'blur(20px)',
            position: 'relative',
            padding: '2.5rem 1.5rem'
          }}>
            <video 
              src="/assets/videos/under-work.mp4" 
              autoPlay 
              loop 
              muted 
              playsInline
              style={{
                width: '100%',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                marginBottom: '1.5rem',
                display: 'block'
              }}
            />
            <h2 className="londrina-shadow-regular text-gold-gradient" style={{ fontSize: '2rem', letterSpacing: '0.05em', textTransform: 'uppercase', margin: '0 0 0.5rem 0' }}>
              UNDER CONSTRUCTION
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', margin: '0' }}>
              We are currently crafting a premium experience for this section. Please check back soon!
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!bookingType) {
    return (
      <div className="order-minimal-page">
        <Link href="/" className="minimal-back-btn">
          <ArrowLeft size={20} />
          <span>Back</span>
        </Link>

        <div className="order-minimal-bg" />
        
        <motion.div 
          className="order-minimal-container"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="order-minimal-title londrina-shadow-regular text-gold-gradient">SELECT SERVICE</h1>
          
          <div className="order-minimal-options">
            <Link href="/Reservations/table" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <motion.div 
                className="order-option-card"
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="option-icon table-booking-icon"></div>
                <span>Tables for celebration</span>
              </motion.div>
            </Link>

            <Link href="/Reservations/pvt_space" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <motion.div 
                className="order-option-card"
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="option-icon private-space-icon"></div>
                <span>Private Space for celebration</span>
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="reservations-page">
      {/* Background Grid & Glows */}
      <div className="res-hero-bg" />
      <div className="res-hero-grid" />
      <div className="res-hero-glow" />

      <div className="res-container">
        {/* Cinematic Header */}
        <div className="res-header">
          <span className="res-header-eyebrow">
            <span className="res-eyebrow-line" />
            BOOK YOUR EXPERIENCE
            <span className="res-eyebrow-line" />
          </span>
          <h1 className="res-header-title londrina-shadow-regular text-gold-gradient">
            RESERVATIONS
          </h1>
          <p className="res-header-sub">
            Secure premium dining tables or reserve ultra-exclusive private party spaces in Patna.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!successData ? (
            <motion.div 
              key="booking-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="res-card-wrapper"
            >
              {/* Back to Options Action */}
              <button
                type="button"
                onClick={() => setBookingType(null)}
                className="res-back-to-types"
              >
                <ArrowLeft size={14} /> Back to Options
              </button>

              {/* Type Switcher */}
              <div className="res-type-switch">
                <button
                  type="button"
                  onClick={() => handleTypeChange('table')}
                  className={`res-switch-btn ${bookingType === 'table' ? 'active' : ''}`}
                >
                  {bookingType === 'table' && (
                    <motion.div layoutId="switcher-glow" className="res-switch-glow" />
                  )}
                  <span className="res-switch-label">🍽️ Table Booking</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('private_space')}
                  className={`res-switch-btn ${bookingType === 'private_space' ? 'active' : ''}`}
                >
                  {bookingType === 'private_space' && (
                    <motion.div layoutId="switcher-glow" className="res-switch-glow" />
                  )}
                  <span className="res-switch-label">🎉 Private Event Space</span>
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="res-form">
                
                {/* Section 1: Customer Info */}
                <div className="res-form-section">
                  <h3 className="section-title">
                    <span className="section-step">1</span> Contact Details
                  </h3>
                  <div className="res-form-grid">
                    <div className="form-group">
                      <label className="form-label"><User size={13} /> Full Name</label>
                      <input 
                        type="text" 
                        name="name" 
                        required 
                        value={formData.name} 
                        onChange={handleInputChange} 
                        className="form-input" 
                        placeholder="John Doe" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><Phone size={13} /> Mobile Number</label>
                      <input 
                        type="tel" 
                        name="phone" 
                        required 
                        value={formData.phone} 
                        onChange={handleInputChange} 
                        className="form-input" 
                        placeholder="+91 XXXXX XXXXX" 
                      />
                    </div>
                    <div className="form-group col-span-full">
                      <label className="form-label"><Mail size={13} /> Email Address</label>
                      <input 
                        type="email" 
                        name="email" 
                        required 
                        value={formData.email} 
                        onChange={handleInputChange} 
                        className="form-input" 
                        placeholder="johndoe@example.com" 
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Date, Guest & Time Info */}
                <div className="res-form-section">
                  <h3 className="section-title">
                    <span className="section-step">2</span> Booking Specifications
                  </h3>
                  <div className="res-form-grid">
                    <div className="form-group">
                      <label className="form-label"><Calendar size={13} /> Select Date</label>
                      <input 
                        type="date" 
                        name="date" 
                        required 
                        value={formData.date} 
                        onChange={handleInputChange} 
                        className="form-input text-white" 
                        min={new Date().toLocaleDateString('en-CA')}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label"><Users size={13} /> Total Guests</label>
                      <div className="guests-counter-wrap">
                        <button 
                          type="button" 
                          onClick={() => handleGuestChange(-1)} 
                          className="counter-btn"
                        >
                          -
                        </button>
                        <span className="counter-val">{formData.guestsCount} {formData.guestsCount === 1 ? 'Guest' : 'Guests'}</span>
                        <button 
                          type="button" 
                          onClick={() => handleGuestChange(1)} 
                          className="counter-btn"
                        >
                          +
                        </button>
                      </div>
                      <span className="counter-hint">
                        {bookingType === 'table' ? 'Max 20 per table booking' : 'Min 10 guests for private events'}
                      </span>
                    </div>

                    {/* Time Slots */}
                    <div className="form-group col-span-full">
                      <label className="form-label"><Clock size={13} /> Select Time Slot</label>
                      <div className="slots-grid">
                        {timeSlots.map(time => (
                          <button
                            key={time}
                            type="button"
                            onClick={() => handleSelectTime(time)}
                            className={`slot-pill ${formData.timeSlot === time ? 'active' : ''}`}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Booking Customizations */}
                <div className="res-form-section">
                  <h3 className="section-title">
                    <span className="section-step">3</span> 
                    {bookingType === 'table' ? 'Preferred Dining Zone' : 'Event Space Details'}
                  </h3>

                  {bookingType === 'table' ? (
                    <>
                      <div className="zones-grid">
                        {activeZones.map(z => (
                          <div
                            key={z.name}
                            onClick={() => handleSelectZone(z.name)}
                            className={`zone-card ${formData.zoneName === z.name ? 'active' : ''}`}
                          >
                            <div className="zone-card-header">
                              <span className="zone-pill">{z.label}</span>
                              {formData.zoneName === z.name && (
                                <span className="zone-selected-dot"><Check size={10} /></span>
                              )}
                            </div>
                            <h4 className="zone-name">{z.name}</h4>
                            <p className="zone-desc">{z.desc}</p>
                          </div>
                        ))}
                      </div>

                      {/* Dynamic Table Selector */}
                      <div className="res-tables-section">
                        <label className="form-label mb-3 block" style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Users size={13} /> Select Sitting Space (Table)
                        </label>
                        {dbTables.filter(t => t.zoneName === formData.zoneName).length > 0 ? (
                          <div className="tables-grid">
                            {dbTables
                              .filter(t => t.zoneName === formData.zoneName)
                              .map(table => (
                                <div
                                  key={table._id}
                                  onClick={() => setSelectedTable(table)}
                                  className={`table-card ${selectedTable?._id === table._id ? 'active' : ''}`}
                                >
                                  <span className="table-card-num">{table.tableNumber}</span>
                                  <span className="table-card-capacity">{table.seatingCapacity} Seats</span>
                                </div>
                              ))}
                          </div>
                        ) : (
                          <p className="text-zinc-500 text-xs italic mt-2" style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', fontStyle: 'italic' }}>
                            No custom tables configured in the database for this zone. A table will be automatically assigned.
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="events-select-section">
                      <label className="form-label mb-3 block"><Music size={13} /> Select Event Category</label>
                      <div className="event-pills-grid">
                        {eventTypes.map(ev => (
                          <button
                            key={ev}
                            type="button"
                            onClick={() => handleSelectEvent(ev)}
                            className={`event-category-pill ${formData.eventType === ev ? 'active' : ''}`}
                          >
                            {ev}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Special Requests */}
                  <div className="form-group mt-6 col-span-full">
                    <label className="form-label"><Sparkles size={13} /> Special Requests / Food Catering Needs</label>
                    <textarea
                      name="specialRequests"
                      rows={3}
                      value={formData.specialRequests}
                      onChange={handleInputChange}
                      className="form-textarea"
                      placeholder={bookingType === 'table' 
                        ? 'Cakes, high-chairs, candle light arrangements, preferred tables...' 
                        : 'Custom music/DJ needs, sound limits, catering options, theme colors...'}
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="res-error-block">
                    {errorMsg}
                  </div>
                )}

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={loading}
                  className="res-submit-btn"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Secure Reservation</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

              </form>
            </motion.div>
          ) : (
            /* Success Receipt Modal State */
            <motion.div
              key="success-receipt"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="success-receipt-container"
            >
              <div className="success-badge-glow">
                <Check size={28} className="text-white" />
              </div>
              <h2 className="success-title">RESERVATION CONFIRMED</h2>
              <p className="success-sub">
                Your luxury experience at Magnet is secured. We look forward to hosting you!
              </p>

              {/* Receipt Body */}
              <div className="receipt-card">
                <div className="receipt-border-decor" />
                <div className="receipt-header">
                  <span className="receipt-label">RESERVATION TICKET</span>
                  <span className="receipt-id">#{successData._id?.slice(-8).toUpperCase()}</span>
                </div>

                <div className="receipt-divider" />

                <div className="receipt-grid">
                  <div className="receipt-item">
                    <span className="item-label">Guest</span>
                    <span className="item-val">{successData.name}</span>
                  </div>
                  <div className="receipt-item">
                    <span className="item-label">Phone</span>
                    <span className="item-val">{successData.phone}</span>
                  </div>
                  <div className="receipt-item">
                    <span className="item-label">Date</span>
                    <span className="item-val">
                      {new Date(successData.date).toLocaleDateString('en-US', {
                        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="receipt-item">
                    <span className="item-label">Time</span>
                    <span className="item-val">{successData.timeSlot}</span>
                  </div>
                  <div className="receipt-item">
                    <span className="item-label">Size</span>
                    <span className="item-val">{successData.guestsCount} People</span>
                  </div>
                  <div className="receipt-item">
                    <span className="item-label">Booking Type</span>
                    <span className="item-val uppercase text-emerald-400 font-bold tracking-wider">
                      {successData.bookingType === 'table' ? 'Dining Table' : 'Private Space'}
                    </span>
                  </div>
                  
                  {successData.bookingType === 'table' ? (
                    <>
                      <div className="receipt-item">
                        <span className="item-label">Zone</span>
                        <span className="item-val">{successData.zoneName}</span>
                      </div>
                      <div className="receipt-item">
                        <span className="item-label">Assigned Table</span>
                        <span className="item-val text-gold-gradient font-black">{successData.tableNumber || 'Assigned on arrival'}</span>
                      </div>
                    </>
                  ) : (
                    <div className="receipt-item col-span-full">
                      <span className="item-label">Event Type</span>
                      <span className="item-val">{successData.eventType}</span>
                    </div>
                  )}

                  {successData.specialRequests && (
                    <div className="receipt-item col-span-full border-t border-white/5 pt-3 mt-1">
                      <span className="item-label">Special requests</span>
                      <span className="item-val italic text-[11px] font-normal leading-relaxed text-zinc-400">"{successData.specialRequests}"</span>
                    </div>
                  )}
                </div>

                <div className="receipt-divider" />
                
                <div className="receipt-footer">
                  <div className="flex items-center gap-1.5 text-zinc-500 text-[10px] tracking-widest uppercase">
                    <ShieldCheck size={12} className="text-emerald-500" />
                    <span>Instant Mongoose Database Entry</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-zinc-500 text-[10px] tracking-widest uppercase mt-1">
                    <MapPin size={10} />
                    <span>GV Mall, Boring Road, Patna</span>
                  </div>
                </div>
              </div>

              {/* Reset/Print Actions */}
              <div className="flex gap-4 w-full max-w-sm">
                <button
                  onClick={() => {
                    setSuccessData(null);
                    setBookingType(null);
                  }}
                  className="reset-btn"
                >
                  Book Another
                </button>
                <button
                  onClick={() => window.print()}
                  className="print-btn"
                >
                  Print Ticket
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
