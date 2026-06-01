'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import BorderGlow from '../components/BorderGlow';
import './Tickets.css';

const socialItems = [
  { label: 'Instagram', link: 'https://instagram.com' },
  { label: 'Facebook', link: 'https://facebook.com' },
  { label: 'Twitter', link: 'https://twitter.com' },
];

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return {
    day: d.getDate(),
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    full: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
  };
}

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-cover" />
      <div className="skeleton-body">
        <div className="skeleton-line medium" />
        <div className="skeleton-line short" />
        <div className="skeleton-line" />
        <div className="skeleton-line short" />
      </div>
    </div>
  );
}

function EventCard({ event, i, formatDate, onBook }) {
  const date = formatDate(event.date);
  const spotsLeft = event.maxCapacity - event.currentBookings;
  const isSoldOut = spotsLeft <= 0;
  
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const images = event.images && event.images.length > 0 ? event.images : (event.coverImage ? [event.coverImage] : []);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIdx(prev => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: i * 0.1 }}
    >
      <BorderGlow
        className="event-card"
        edgeSensitivity={40}
        glowColor="349 84 54"
        backgroundColor="transparent"
        borderRadius={0}
        glowRadius={30}
        glowIntensity={1.5}
        coneSpread={20}
        animated={true}
        colors={['#D72638', '#5227FF', '#111']}
      >
        <div className="event-card-cover" style={{ position: 'relative' }}>
          {images.length > 0 ? (
            images.map((img, idx) => (
              <img 
                key={idx} 
                src={img} 
                alt={event.name} 
                style={{
                  position: idx === 0 ? 'relative' : 'absolute',
                  top: 0, left: 0, width: '100%', height: '100%',
                  opacity: currentImageIdx === idx ? 1 : 0,
                  transition: 'opacity 1s ease-in-out',
                  objectFit: 'cover'
                }} 
              />
            ))
          ) : (
            <div style={{
              width: '100%', height: '100%',
              background: '#0a0a0a',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', color: 'rgba(255,255,255,0.1)',
              fontFamily: 'var(--font-heading)', letterSpacing: '0.2em'
            }}>
              MAGNET
            </div>
          )}
          <div className="event-card-date-badge">
            <span className="day">{date.day}</span>
            <span className="month">{date.month}</span>
          </div>
        </div>

        <div className="event-card-body">
          <h3 className="event-card-name">{event.name}</h3>
          <div className="event-card-time">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12,6 12,12 16,14" />
            </svg>
            {date.weekday} · {event.time}
          </div>
          {event.description && (
            <p className="event-card-desc">{event.description}</p>
          )}
          <div className="event-card-footer">
            <div className="event-card-price" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div>₹{event.pricePerPerson} <span style={{ fontSize: '0.65rem' }}>/ STAG (₹300 Food Cover)</span></div>
              <div>FREE <span style={{ fontSize: '0.65rem' }}>/ GIRLS</span></div>
            </div>
            <div className={`event-card-spots ${spotsLeft < 20 ? 'low' : ''}`}>
              {isSoldOut ? 'SOLD OUT' : `${spotsLeft} spots left`}
            </div>
          </div>
          <button
            className="event-card-btn"
            disabled={isSoldOut}
            onClick={onBook}
          >
            {isSoldOut ? 'Sold Out' : 'Book Now'}
          </button>
        </div>
      </BorderGlow>
    </motion.div>
  );
}

export default function TicketsClient() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [maleCount, setMaleCount] = useState(1);
  const [femaleCount, setFemaleCount] = useState(0);
  const [paying, setPaying] = useState(false);

  const [selectedDate, setSelectedDate] = useState(null);
  const [monthDays, setMonthDays] = useState([]);
  const [firstDayOfWeek, setFirstDayOfWeek] = useState(0);

  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    // Get starting weekday of the 1st of the month (0 = Sun, 1 = Mon, ..., 6 = Sat)
    const firstDayIndex = new Date(year, month, 1).getDay();
    setFirstDayOfWeek(firstDayIndex);
    
    // Get total number of days in the current month
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(year, month, d));
    }
    setMonthDays(days);
  }, []);

  const hasEventOnDate = (dateObj) => {
    return events.some(evt => {
      const d = new Date(evt.date);
      return d.getDate() === dateObj.getDate() &&
             d.getMonth() === dateObj.getMonth() &&
             d.getFullYear() === dateObj.getFullYear();
    });
  };

  const getEventsForDate = (dateObj) => {
    if (!dateObj) return events;
    return events.filter(evt => {
      const d = new Date(evt.date);
      return d.getDate() === dateObj.getDate() &&
             d.getMonth() === dateObj.getMonth() &&
             d.getFullYear() === dateObj.getFullYear();
    });
  };

  const filteredEvents = getEventsForDate(selectedDate);

  const eventsSectionRef = useRef(null);

  const handleDateClick = (day) => {
    const isSelected = selectedDate && 
                       selectedDate.getDate() === day.getDate() &&
                       selectedDate.getMonth() === day.getMonth() &&
                       selectedDate.getFullYear() === day.getFullYear();
    
    if (isSelected) {
      setSelectedDate(null);
    } else {
      setSelectedDate(day);
      setTimeout(() => {
        eventsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events?project=true');
      const data = await res.json();
      if (data.success) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const totalPeople = maleCount + femaleCount;
  const isFormValid = formData.name.trim() !== '' && formData.phone.trim() !== '' && totalPeople > 0;

  const handlePayment = useCallback(async () => {
    if (!selectedEvent || !isFormValid || paying) return;
    setPaying(true);

    try {
      const totalAmount = selectedEvent.pricePerPerson * maleCount; // Females are free
      
      // If total amount is 0 (only girls), we should ideally skip payment gate
      // but for now, Razorpay might reject 0 amount. We will check if totalAmount === 0 and simulate payment
      if (totalAmount === 0) {
        // Skip razorpay, directly verify/create ticket
        try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: 'free_entry_' + Date.now(),
                razorpay_payment_id: 'free_entry_' + Date.now(),
                razorpay_signature: 'free_entry',
                eventId: selectedEvent._id,
                customerName: formData.name,
                customerEmail: formData.email,
                customerPhone: formData.phone,
                numberOfPeople: totalPeople,
                maleCount,
                femaleCount,
                totalAmount: 0,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              router.push(`/Tickets/${verifyData.ticket.ticketId}`);
            } else {
              alert('Ticket creation failed. Please contact support.');
            }
        } catch {
            alert('Error creating free ticket.');
        }
        setPaying(false);
        return;
      }

      // Step 1: Create Razorpay order
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: totalAmount,
          eventName: selectedEvent.name,
          customerName: formData.name,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderData.success) throw new Error(orderData.error);

      // Step 2: Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        image: 'https://magnetclubandrestro.com/of_logo.jpg',
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Magnet Club & Restro',
        description: `${selectedEvent.name} — ${maleCount} Stag(s), ${femaleCount} Girl(s)`,
        order_id: orderData.order.id,
        handler: async function (response) {
          // Step 3: Verify payment and create ticket
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                eventId: selectedEvent._id,
                customerName: formData.name,
                customerEmail: formData.email,
                customerPhone: formData.phone,
                numberOfPeople: totalPeople,
                maleCount,
                femaleCount,
                totalAmount,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              router.push(`/Tickets/${verifyData.ticket.ticketId}`);
            } else {
              alert('Payment verified but ticket creation failed. Please contact support.');
            }
          } catch {
            alert('Error verifying payment. Please contact support.');
          }
          setPaying(false);
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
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
      console.error('Payment error:', err);
      alert('Failed to initiate payment. Please try again.');
      setPaying(false);
    }
  }, [selectedEvent, formData, maleCount, femaleCount, paying, isFormValid, router]);

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="tickets-page">
        {/* Content Wrapper */}
        <div style={{ position: 'relative', zIndex: 1 }}>

        {/* Hero */}
        <div className="h tickets-hero">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="tickets-hero-video"
          >
            <source src="/videos/video-left.mp4" type="video/mp4" />
          </video>
          <div className="tickets-hero-grid" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="tickets-hero-sub">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: 32, height: 1, background: 'rgba(215,38,56,0.4)', display: 'inline-block' }} />
                Upcoming Experiences
                <span style={{ width: 32, height: 1, background: 'rgba(215,38,56,0.4)', display: 'inline-block' }} />
              </span>
            </div>
          </motion.div>
          <motion.h1
            className="tickets-hero-title londrina-shadow-regular text-gold-gradient"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            EVENTS
          </motion.h1>
        </div>

        {/* Monthly Calendar Grid */}
        {!loading && events.length > 0 && (
          <div className="max-w-[1200px] mx-auto px-8 mt-12 mb-6">
            <p className="text-[10px] tracking-[0.2em] text-zinc-500 uppercase font-bold mb-4 text-center">
              Select Experience Date — {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()}
            </p>
            <div className="tickets-calendar-container">
              <div className="calendar-weekdays">
                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((wd) => (
                  <div key={wd} className="weekday-label">{wd}</div>
                ))}
              </div>
              <div className="calendar-days-grid">
                {/* Empty offset days */}
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} className="calendar-day-cell empty" />
                ))}
                
                {/* Month days */}
                {monthDays.map((day, idx) => {
                  const dayNum = day.getDate();
                  const isSelected = selectedDate && 
                                     selectedDate.getDate() === day.getDate() &&
                                     selectedDate.getMonth() === day.getMonth() &&
                                     selectedDate.getFullYear() === day.getFullYear();
                  const isEventDay = hasEventOnDate(day);
                  
                  return (
                    <div
                      key={idx}
                      onClick={() => handleDateClick(day)}
                      className={`calendar-day-cell ${isSelected ? 'selected' : ''} ${isEventDay ? 'has-event' : ''}`}
                    >
                      {dayNum}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Events Grid */}
        <div ref={eventsSectionRef} className="events-section">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="loader-2 loading-text loader-light" style={{ fontSize: '20px', paddingBottom: '6px' }} />
            </div>
          ) : events.length === 0 ? (
            <motion.div
              className="events-empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="events-empty-icon">🎭</div>
              <h3>No Events Scheduled</h3>
              <p>Stay tuned — exciting experiences are on the way</p>
            </motion.div>
          ) : !selectedDate ? (
            // Do not show any event list or placeholder initially
            null
          ) : filteredEvents.length === 0 ? (
            <motion.div
              className="events-empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="events-empty-icon">📅</div>
              <h3>No Events Scheduled</h3>
              <p>No experiences scheduled for this date. Select another date!</p>
            </motion.div>
          ) : (
            <div className="events-grid">
              {filteredEvents.map((event, i) => (
                <EventCard 
                  key={event._id} 
                  event={event} 
                  i={i} 
                  formatDate={formatDate} 
                  onBook={() => {
                    setSelectedEvent(event);
                    setMaleCount(1);
                    setFemaleCount(0);
                  }} 
                />
              ))}
            </div>
          )}
        </div>

        {/* Booking Modal */}
        <AnimatePresence>
          {selectedEvent && (
            <motion.div
              className="booking-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="booking-backdrop"
                onClick={() => !paying && setSelectedEvent(null)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <motion.div
                className="booking-modal"
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                style={{ width: '100%', maxWidth: '520px', zIndex: 1 }}
              >
  
                <button className="booking-close" onClick={() => !paying && setSelectedEvent(null)}>×</button>

                <h2 className="booking-event-name text-gold-gradient">{selectedEvent.name}</h2>
                <p className="booking-event-meta">
                  {formatDate(selectedEvent.date).full} · {selectedEvent.time}
                </p>

                <div className="booking-form">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your name"
                      disabled={paying}
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                      disabled={paying}
                    />
                  </div>

                  <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label>Stags (Male)</label>
                      <div className="people-counter">
                        <button
                          onClick={() => setMaleCount(p => Math.max(0, p - 1))}
                          disabled={maleCount <= 0 || paying}
                        >−</button>
                        <span className="count">{maleCount}</span>
                        <button
                          onClick={() => setMaleCount(p => Math.min(20, p + 1))}
                          disabled={maleCount >= 20 || paying || totalPeople >= (selectedEvent.maxCapacity - selectedEvent.currentBookings)}
                        >+</button>
                      </div>
                    </div>
                    <div>
                      <label>Girls (Female) - FREE</label>
                      <div className="people-counter">
                        <button
                          onClick={() => setFemaleCount(p => Math.max(0, p - 1))}
                          disabled={femaleCount <= 0 || paying}
                        >−</button>
                        <span className="count">{femaleCount}</span>
                        <button
                          onClick={() => setFemaleCount(p => Math.min(20, p + 1))}
                          disabled={femaleCount >= 20 || paying || totalPeople >= (selectedEvent.maxCapacity - selectedEvent.currentBookings)}
                        >+</button>
                      </div>
                    </div>
                  </div>

                  <div className="booking-total">
                    <span className="booking-total-label">Total Amount</span>
                    <span className="booking-total-amount">₹{(selectedEvent.pricePerPerson * maleCount).toLocaleString('en-IN')}</span>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: '#ff6b35', textAlign: 'center', margin: '0.5rem 0', fontFamily: 'var(--font-heading)', letterSpacing: '0.05em' }}>
                    ⚠️ Note: We have strict bouncers at the entry. Please ensure the exact number of Stag and Girl tickets match the people you are bringing.
                  </p>

                  <button
                    className="pay-btn"
                    onClick={handlePayment}
                    disabled={!isFormValid || paying}
                  >
                    <span>
                      {paying 
                        ? 'Processing...' 
                        : (selectedEvent.pricePerPerson * maleCount === 0 ? 'Get Free Ticket' : 'Pay Now')}
                    </span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>
    </>
  );
}
