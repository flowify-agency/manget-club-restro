'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Script from 'next/script';
import { ChevronLeft } from 'lucide-react';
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
              <div>₹{event.pricePerPerson} <span style={{ fontSize: '0.65rem' }}>STAG (₹300 Food Cover)</span></div>
              <div>FREE <span style={{ fontSize: '0.65rem' }}>GIRLS</span></div>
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
    </motion.div>
  );
}

export default function TicketsClient({ initialEvents = [], searchParams }) {
  const router = useRouter();
  const [events, setEvents] = useState(initialEvents);
  const [loading, setLoading] = useState(initialEvents.length === 0);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState({ phone: '' });
  const [maleCount, setMaleCount] = useState(1);
  const [femaleCount, setFemaleCount] = useState(0);
  const [paying, setPaying] = useState(false);
  const [shakeForm, setShakeForm] = useState(false);
  const [formError, setFormError] = useState('');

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
    // If we have initial events and an auto-book query parameter, select it immediately
    const autoEventId = searchParams?.book || searchParams?.event;
    if (autoEventId && initialEvents.length > 0) {
      const matched = initialEvents.find(e => e._id === autoEventId);
      if (matched) {
        setSelectedEvent(matched);
      }
    }
    fetchEvents();
  }, [initialEvents, searchParams]);

  useEffect(() => {
    if (selectedEvent) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedEvent]);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events?project=true');
      const data = await res.json();
      if (data.success) {
        setEvents(data.events);
        
        const autoEventId = searchParams?.book || searchParams?.event;
        if (autoEventId) {
          const matched = data.events.find(e => e._id === autoEventId);
          if (matched) {
            setSelectedEvent(matched);
          } else {
            // Fetch single event directly
            try {
              const singleRes = await fetch(`/api/events/${autoEventId}`);
              const singleData = await singleRes.json();
              if (singleData.success && singleData.event) {
                setSelectedEvent(singleData.event);
              }
            } catch (singleErr) {
              console.error('Failed to fetch single event:', singleErr);
            }
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (formError) setFormError('');
  };

  const totalPeople = maleCount + femaleCount;
  const isFormValid = formData.phone.trim() !== '' && totalPeople > 0;

  const handlePayment = useCallback(async () => {
    if (!selectedEvent || paying) return;

    // Validate inputs
    if (!formData.phone || formData.phone.trim() === '') {
      setFormError('Phone number is required');
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }
    if (formData.phone.trim().length < 10) {
      setFormError('Please enter a valid 10-digit phone number');
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }
    if (totalPeople === 0) {
      setFormError('Please select at least one ticket (Stag or Girl)');
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      return;
    }

    setFormError('');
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
                customerName: 'Customer',
                customerEmail: '',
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
                customerName: 'Customer',
                customerEmail: '',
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
          name: 'Customer',
          email: '',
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
  }, [selectedEvent, formData, maleCount, femaleCount, paying, router]);

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="tickets-page">
        <Link href="/" className="absolute top-8 left-8 flex items-center gap-1 text-white hover:text-gold transition-all duration-300 z-[9999] font-heading text-lg font-bold uppercase tracking-wider cursor-pointer pointer-events-auto" aria-label="Back">
          <ChevronLeft size={36} strokeWidth={3.5} />
          <span>Back</span>
        </Link>
        {/* Content Wrapper */}
        <div 
          style={{ position: 'relative', zIndex: 1 }} 
          className={selectedEvent ? 'blur-background-active' : 'transition-filter'}
        >

        {/* Sleek Event Header Section */}
        <div className="tickets-header-section pt-32 pb-8 text-center px-4 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[150px] bg-red-800/10 blur-[80px] pointer-events-none rounded-full" />
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', textTransform: 'uppercase', letterSpacing: '0.4em', color: 'var(--color-text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-heading)' }}>
              <span style={{ width: 24, height: 1, background: 'rgba(215,38,56,0.4)', display: 'inline-block' }} />
              Upcoming Experiences
              <span style={{ width: 24, height: 1, background: 'rgba(215,38,56,0.4)', display: 'inline-block' }} />
            </span>
            <h1 className="tickets-title londrina-shadow-regular text-gold-gradient text-5xl md:text-7xl mt-2 uppercase tracking-wide">
              EVENTS
            </h1>
          </motion.div>
        </div>

        {/* Monthly Calendar Grid */}
        {!loading && events.length > 0 && (
          <div className="max-w-[1200px] mx-auto px-8 mt-6 mb-6">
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

        </div>

        {/* Booking Modal */}
        <AnimatePresence>
          {selectedEvent && (
            <motion.div
              className="booking-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
            >
              <motion.div
                className="booking-backdrop"
                onClick={() => !paying && setSelectedEvent(null)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
              />
              <motion.div
                className="booking-modal"
                initial={{ opacity: 0, scale: 0.85, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: 40 }}
                transition={{ type: 'spring', damping: 30, stiffness: 120 }}
                style={{ width: '100%', maxWidth: '520px', zIndex: 1 }}
              >
              
                  <div className="booking-modal-inner">
                    <button className="booking-close" onClick={() => !paying && setSelectedEvent(null)}>×</button>

                    <h2 className="booking-event-name text-gold-gradient">{selectedEvent.name}</h2>
                    <p className="booking-event-meta">
                      {formatDate(selectedEvent.date).full} · {selectedEvent.time}
                    </p>

                    <div className={`booking-form ${shakeForm ? 'shake-form' : ''}`}>
                      <div className="form-group">
                        <label>Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={(e) => { handleInputChange(e); setFormError(''); }}
                          placeholder="Enter your phone number"
                          disabled={paying}
                        />
                      </div>

                      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <label>Stags (Male)</label>
                          <div className="people-counter">
                            <button
                              onClick={() => { setMaleCount(p => Math.max(0, p - 1)); setFormError(''); }}
                              disabled={maleCount <= 0 || paying}
                            >−</button>
                            <span className="count">{maleCount}</span>
                            <button
                              onClick={() => { setMaleCount(p => Math.min(20, p + 1)); setFormError(''); }}
                              disabled={maleCount >= 20 || paying || totalPeople >= (selectedEvent.maxCapacity - selectedEvent.currentBookings)}
                            >+</button>
                          </div>
                        </div>
                        <div>
                          <label>Girls (Female) — Free</label>
                          <div className="people-counter">
                            <button
                              onClick={() => { setFemaleCount(p => Math.max(0, p - 1)); setFormError(''); }}
                              disabled={femaleCount <= 0 || paying}
                            >−</button>
                            <span className="count">{femaleCount}</span>
                            <button
                              onClick={() => { setFemaleCount(p => Math.min(20, p + 1)); setFormError(''); }}
                              disabled={femaleCount >= 20 || paying || totalPeople >= (selectedEvent.maxCapacity - selectedEvent.currentBookings)}
                            >+</button>
                          </div>
                        </div>
                      </div>

                      {selectedEvent.pricePerPerson * maleCount > 0 && (
                        <div className="booking-total">
                          <span className="booking-total-label">Total Amount</span>
                          <span className="booking-total-amount">₹{(selectedEvent.pricePerPerson * maleCount).toLocaleString('en-IN')}</span>
                        </div>
                      )}

                      {formError && (
                        <div className="form-validation-error">
                          {formError}
                        </div>
                      )}

                      <p style={{ fontSize: '0.8rem', color: '#ff6b35', textAlign: 'center', margin: '0.5rem 0', fontFamily: 'var(--font-heading)', letterSpacing: '0.05em' }}>
                        ⚠️ Note: We have strict bouncers at the entry. Please ensure the exact number of Stag and Girl tickets match the people you are bringing.
                      </p>

                      <button
                        className="pay-btn"
                        onClick={handlePayment}
                        disabled={paying}
                      >
                        <span>
                          {paying 
                            ? 'Processing...' 
                            : (selectedEvent.pricePerPerson * maleCount === 0 ? 'Get Free Ticket' : 'Pay Now')}
                        </span>
                      </button>
                    </div>
                  </div>
              
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
