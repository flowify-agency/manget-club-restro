'use client';

import { useState, useRef, useEffect } from 'react';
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
  Mail, 
  Users, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle, 
  MapPin, 
  Music, 
  Flame, 
  Tv, 
  PartyPopper,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import BorderGlow from '../../components/BorderGlow';
import './pvt_space.css';
const getShortId = (mongoId) => {
  if (!mongoId) return 'PL0000';
  const lastFourHex = mongoId.slice(-4);
  const num = parseInt(lastFourHex, 16);
  const code = (isNaN(num) ? 0 : num) % 9000 + 1000;
  return `PL${code}`;
};

export default function PrivateSpaceCelebrationPage() {
  const router = useRouter();
  const bookNowRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    date: '',
    startTime: '2:00 PM',
    duration: 3,
    guestsCount: 15,
    eventType: 'Birthday Party',
    specialRequests: ''
  });

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [hasConflict, setHasConflict] = useState(false);
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(1); // 1 = Date, 2 = Time Slot, 3 = Details Form
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    name: '',
    phone: '',
  });
  const [paying, setPaying] = useState(false);
  const [monthDays, setMonthDays] = useState([]);
  const [firstDayOfWeek, setFirstDayOfWeek] = useState(0);

  const [customStartTime, setCustomStartTime] = useState('1:00 PM');
  const [customDuration, setCustomDuration] = useState(2);

  const [existingBookings, setExistingBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const times24 = {
    '12:00 PM': 12, '1:00 PM': 13, '2:00 PM': 14, '3:00 PM': 15,
    '4:00 PM': 16, '5:00 PM': 17, '6:00 PM': 18, '7:00 PM': 19,
    '8:00 PM': 20, '9:00 PM': 21, '10:00 PM': 22
  };

  const isWeekend = (dateObj) => {
    if (!dateObj) return false;
    const day = dateObj.getDay();
    return day === 0 || day === 6; // 0 = Sunday, 6 = Saturday
  };

  // Helper to parse timeSlot string (e.g. "1:00 PM - 3:00 PM (2 Hours)" or "1:00 PM (2 Hours)")
  // Returns { startHour, duration, endHour } in 24-hour format
  const parseTimeSlot = (timeSlotStr) => {
    if (!timeSlotStr) return null;

    // Extract duration (e.g. "(2 Hours)" or "(2 Hour)")
    const durationMatch = timeSlotStr.match(/\((\d+)\s*Hours?\)/i);
    const duration = durationMatch ? parseInt(durationMatch[1], 10) : 1;

    // Extract start time (e.g. "1:00 PM")
    const startPartMatch = timeSlotStr.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
    if (!startPartMatch) return null;

    let hour = parseInt(startPartMatch[1], 10);
    const minute = startPartMatch[2] ? parseInt(startPartMatch[2], 10) : 0;
    const ampm = startPartMatch[3].toUpperCase();

    if (ampm === 'PM' && hour !== 12) {
      hour += 12;
    }
    if (ampm === 'AM' && hour === 12) {
      hour = 0;
    }

    const startHour = hour + (minute / 60);
    const endHour = startHour + duration;

    return {
      startHour,
      duration,
      endHour
    };
  };

  // Dynamically calculate availability and max allowed duration for a given start time
  const getAvailableInfoForStart = (startTimeStr, dateObj) => {
    if (!startTimeStr || !dateObj) return { isBooked: false, maxDuration: 12 };

    const startHour = times24[startTimeStr] || 12;
    const isWeekendDay = isWeekend(dateObj);

    // Calculate max duration based on weekend evening block (starts at 6:00 PM / 18:00)
    // or standard close time (10:00 PM / 22:00)
    let limitHour = isWeekendDay ? 18 : 22;
    let maxDuration = limitHour - startHour;

    if (maxDuration <= 0) {
      return { isBooked: true, maxDuration: 0, reason: 'Outside operating hours' };
    }

    // Parse all existing bookings to check for overlap/limit checks
    const parsedBookings = existingBookings
      .map(b => parseTimeSlot(b.timeSlot))
      .filter(Boolean);

    // Check if this startHour falls inside any existing booking
    const overlapBooking = parsedBookings.find(b => startHour >= b.startHour && startHour < b.endHour);
    if (overlapBooking) {
      return { isBooked: true, maxDuration: 0, reason: 'Already booked' };
    }

    // Find the nearest upcoming booking that starts after our startHour
    let nextBookingStartHour = limitHour;
    for (const b of parsedBookings) {
      if (b.startHour > startHour && b.startHour < nextBookingStartHour) {
        nextBookingStartHour = b.startHour;
      }
    }

    maxDuration = nextBookingStartHour - startHour;

    return {
      isBooked: maxDuration <= 0,
      maxDuration: Math.max(0, maxDuration),
      reason: maxDuration <= 0 ? 'Already booked' : null
    };
  };

  const getMaxDuration = (startTimeStr, dateObj) => {
    if (!startTimeStr || !dateObj) return 12;
    const info = getAvailableInfoForStart(startTimeStr, dateObj);
    return info.maxDuration;
  };

  const getEndTimeStr = (startTimeStr, durationHours) => {
    if (!startTimeStr) return '';
    const startHour = times24[startTimeStr] || 12;
    const endHour = startHour + durationHours;
    
    if (endHour === 12) return '12:00 PM';
    if (endHour === 24) return '12:00 AM';
    if (endHour > 24) {
      const hour = endHour - 24;
      return `${hour}:00 AM`;
    }
    if (endHour > 12) {
      const hour = endHour - 12;
      return `${hour}:00 PM`;
    }
    return `${endHour}:00 AM`;
  };

  // Fetch existing bookings when selectedDate changes
  useEffect(() => {
    if (!selectedDate) {
      setExistingBookings([]);
      return;
    }

    const fetchBookedSlots = async () => {
      setLoadingBookings(true);
      try {
        const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
        const res = await fetch(`/api/reservations?bookingType=private_space&date=${dateStr}`);
        const data = await res.json();
        if (data.success) {
          // Filter out cancelled bookings
          const activeBookings = data.reservations.filter(r => r.status !== 'cancelled');
          setExistingBookings(activeBookings);
        } else {
          console.error('Failed to load reservations:', data.error);
        }
      } catch (err) {
        console.error('Error fetching reservations:', err);
      } finally {
        setLoadingBookings(false);
      }
    };

    fetchBookedSlots();
  }, [selectedDate]);

  // Set an available default start time when date or existing bookings change
  useEffect(() => {
    if (selectedDate) {
      const allowedTimes = isWeekend(selectedDate)
        ? ['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM']
        : ['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'];

      // Find the first time slot that is NOT booked
      const firstAvailable = allowedTimes.find(t => {
        const info = getAvailableInfoForStart(t, selectedDate);
        return !info.isBooked && info.maxDuration > 0;
      });

      if (firstAvailable) {
        setCustomStartTime(firstAvailable);
      } else {
        // If all slots are booked, default to '12:00 PM' but it will be disabled in the UI
        setCustomStartTime('12:00 PM');
      }
    }
  }, [selectedDate, existingBookings]);

  useEffect(() => {
    if (selectedDate) {
      const allowedTimes = isWeekend(selectedDate)
        ? ['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM']
        : ['12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'];
      
      if (!allowedTimes.includes(customStartTime)) {
        const firstAvailable = allowedTimes.find(t => !getAvailableInfoForStart(t, selectedDate).isBooked);
        setCustomStartTime(firstAvailable || '12:00 PM');
      }
    }
  }, [selectedDate, customStartTime, existingBookings]);

  useEffect(() => {
    if (customStartTime && selectedDate) {
      const maxDur = getMaxDuration(customStartTime, selectedDate);
      if (customDuration > maxDur) {
        setCustomDuration(maxDur > 0 ? maxDur : 1);
      }
    }
  }, [customStartTime, selectedDate, existingBookings]);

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

  const handlePayment = async () => {
    if (!selectedDate || !selectedTimeSlot || paying) return;
    if (!bookingForm.name.trim() || bookingForm.phone.length !== 10) {
      alert('Please enter a valid 10-digit phone number.');
      return;
    }

    setPaying(true);

    try {
      const hours = selectedTimeSlot.hours;
      const totalAmount = hours * 1000; // ₹1,000 per hour
      const formattedDate = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

      // Step 1: Create Razorpay order
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: totalAmount,
          eventName: 'Private Space Booking',
          customerName: bookingForm.name,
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
        description: `Private Space Booking - ${hours} Hour(s) on ${formattedDate}`,
        order_id: orderData.order.id,
        handler: async function (response) {
          try {
            const generatedEmail = `${bookingForm.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest'}@magnet.com`;
            const formattedTimeSlot = `${selectedTimeSlot.label} (${hours} Hours)`;
            const referredBy = (typeof window !== 'undefined' && sessionStorage.getItem('booking_referred_by')) || new URLSearchParams(window.location.search).get('where') || null;

            const res = await fetch('/api/reservations', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                bookingType: 'private_space',
                name: bookingForm.name,
                phone: bookingForm.phone,
                email: generatedEmail,
                date: formattedDate,
                timeSlot: formattedTimeSlot,
                guestsCount: 15,
                eventType: 'Private Space',
                specialRequests: `Razorpay Paid: ₹${totalAmount}. Order: ${response.razorpay_order_id}`,
                referredBy
              })
            });

            const data = await res.json();
            if (data.success) {
              setIsBookModalOpen(false);
              // Redirect to the dynamic ticket page
              router.push(`/Reservations/pvt_space/${data.reservation._id}`);
            } else {
              alert(data.error || 'Failed to complete reservation. Please contact support.');
            }
          } catch (err) {
            console.error('Reservation creation failed:', err);
            alert('Error creating reservation. Please contact support.');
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
      alert('Failed to initiate payment. Please try again.');
      setPaying(false);
    }
  };

  const galleryImages = [
    '/imgs/pvt_sp/IMG_20260519_154528.jpg.jpeg',
    '/imgs/pvt_sp/IMG_20260519_154535.jpg.jpeg',
    '/imgs/pvt_sp/IMG_20260519_154542.jpg.jpeg',
    '/imgs/pvt_sp/IMG_20260519_154548.jpg.jpeg',
    '/imgs/pvt_sp/IMG_20260519_154552.jpg.jpeg'
  ];

  const startTimes = [
    '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', 
    '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM'
  ];

  const eventTypes = [
    'Birthday Party',
    'Corporate Event',
    'Anniversary / Date Night',
    'Club VIP Night / Private DJ',
    'Social Gathering'
  ];

  // Check slot restriction: No bookings Sat/Sun between 6-11 PM (18:00 - 23:00)
  const validateSlotConflict = (dateStr, startTimeStr, durationHours) => {
    if (!dateStr || !startTimeStr) return false;
    
    // Parse date to check day of week
    const dateObj = new Date(dateStr);
    const dayOfWeek = dateObj.getDay(); 
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // 0 = Sunday, 6 = Saturday
    
    if (!isWeekend) return false;

    // Parse start time (e.g. "7:00 PM" -> 19)
    let startHour = parseInt(startTimeStr.split(':')[0]);
    const isPM = startTimeStr.includes('PM');
    if (isPM && startHour !== 12) startHour += 12;
    if (!isPM && startHour === 12) startHour = 0;

    const durationNum = parseInt(durationHours);
    const endHour = startHour + durationNum;

    const startConflict = 18; // 6:00 PM
    const endConflict = 23;   // 11:00 PM

    // Check overlap: Start time is inside conflict, OR end time is inside conflict, 
    // OR reservation spans completely across conflict window
    return startHour < endConflict && endHour > startConflict;
  };

  // Re-run conflict detection whenever inputs change
  useEffect(() => {
    const isConflicting = validateSlotConflict(
      formData.date,
      formData.startTime,
      formData.duration
    );
    setHasConflict(isConflicting);
  }, [formData.date, formData.startTime, formData.duration]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectEvent = (eventType) => {
    setFormData(prev => ({ ...prev, eventType }));
  };

  const handleGuestChange = (change) => {
    setFormData(prev => {
      const newVal = prev.guestsCount + change;
      if (newVal >= 10 && newVal <= 150) {
        return { ...prev, guestsCount: newVal };
      }
      return prev;
    });
  };

  const handleDurationChange = (change) => {
    setFormData(prev => {
      const newVal = prev.duration + change;
      if (newVal >= 1 && newVal <= 12) {
        return { ...prev, duration: newVal };
      }
      return prev;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hasConflict) {
      setErrorMsg('Cannot reserve during Saturday/Sunday 6:00 PM - 11:00 PM exclusion window.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const formattedTimeSlot = `${formData.startTime} (${formData.duration} Hours)`;
      const referredBy = (typeof window !== 'undefined' && sessionStorage.getItem('booking_referred_by')) || new URLSearchParams(window.location.search).get('where') || null;
      
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingType: 'private_space',
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          date: formData.date,
          timeSlot: formattedTimeSlot,
          guestsCount: formData.guestsCount,
          eventType: formData.eventType,
          specialRequests: formData.specialRequests || `Duration: ${formData.duration} hours. Starting at ${formData.startTime}`,
          referredBy
        })
      });

      const data = await res.json();
      if (data.success) {
        // Redirect to the dynamic ticket page
        router.push(`/Reservations/pvt_space/${data.reservation._id}`);
      } else {
        setErrorMsg(data.error || 'Failed to complete reservation. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pvt-space-page">
      {/* Cinematic Glowing Backgrounds */}
      <div className="pvt-hero-bg" />
      <div className="pvt-hero-grid" />
      <div className="pvt-hero-glow" />

      <AnimatePresence mode="wait">
          <motion.div
            key="booking-flow"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Full-bleed Video Hero Section */}
            <div className="pvt-hero">
              <video 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="pvt-hero-video"
              >
                <source src="/videos/pvt_sp_pc.mp4" type="video/mp4" media="(min-width: 769px)" />
                <source src="/videos/pvt_sp.mp4" type="video/mp4" />
              </video>
              <div className="pvt-hero-grid" />
              
              {/* Floating Back Button */}
              <Link href="/Reservations" className="pvt-back-btn-floating">
                <ArrowLeft size={14} /> Back to Reservations
              </Link>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="pvt-hero-sub"
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: 32, height: 1, background: 'rgba(215,38,56,0.4)', display: 'inline-block' }} />
                  Exclusive Celebrations
                  <span style={{ width: 32, height: 1, background: 'rgba(215,38,56,0.4)', display: 'inline-block' }} />
                </span>
              </motion.div>

              <motion.h1
                className="pvt-hero-title londrina-shadow-regular text-gold-gradient"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                PRIVATE SPACE
              </motion.h1>
            </div>

            <div className="pvt-container" style={{ paddingBottom: '6rem' }}>
              {/* Occasions List - Perfect For Birthday Parties, Private Parties, Celebrations */}
              <div className="pvt-occasions-wrap">
                <div className="pvt-occasions-header">
                  <h2 className="londrina-shadow-regular text-gold-gradient">PERFECT FOR ANY OCCASION</h2>
                </div>
                <ul className="pvt-occasions-list">
                  <li>Private Birthday Parties</li>
                  <li>Private Parties</li>
                  <li>Private Celebrations</li>
                </ul>
              </div>

              {/* Cinematic Image Showcase Gallery */}
              <div className="pvt-gallery-wrap">
                <div className="pvt-gallery-featured-container">
                  <div className="pvt-gallery-glow-wrap">
                    <div 
                      className="pvt-gallery-glow" 
                      style={{ backgroundImage: `url(${galleryImages[activeImgIndex]})` }} 
                    />
                  </div>
                  <div className="pvt-gallery-featured">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeImgIndex}
                        src={galleryImages[activeImgIndex]}
                        alt="Private Celebration Space"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.4, ease: "easeInOut" }}
                        className="pvt-gallery-img"
                      />
                    </AnimatePresence>
                    <div className="pvt-gallery-badge">
                      <span> EXPERIENCE</span>
                    </div>
                  </div>
                </div>
                <div className="pvt-gallery-thumbs">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImgIndex(idx)}
                      className={`pvt-gallery-thumb-item ${activeImgIndex === idx ? 'active' : ''}`}
                    >
                      <img src={img} alt={`Space View ${idx + 1}`} />
                      <span className="pvt-gallery-thumb-indicator" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Premium Ticket-Like Hero Page */}
              <div className="pvt-hero-ticket-wrap">
                <BorderGlow
                  edgeSensitivity={30}
                  glowColor="349 84 54"
                  backgroundColor="transparent"
                  borderRadius={24}
                  glowRadius={40}
                  glowIntensity={1.8}
                  coneSpread={25}
                  animated={true}
                  colors={['#D72638', '#FFD700', '#151515']}
                  className="w-full max-w-[750px]"
                >
                  <div 
                    className="pvt-ticket"
                    onClick={() => {
                      bookNowRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <div className="pvt-ticket-body">
                      <div className="pvt-ticket-brand">
                        <span className="pvt-ticket-brand-dot" />
                        MAGNET CLUB & RESTRO
                        <span className="pvt-ticket-brand-dot" />
                      </div>
                      <div>
                        <h1 className="pvt-ticket-title londrina-shadow-regular text-gold-gradient">
                          PRIVATE CELEBRATION
                        </h1>
                        <p className="pvt-ticket-desc">
                          Book your ultra-exclusive premium private space experience at Boring Road's elite nightclub. Absolute privacy, custom soundtracks, catering, and security.
                        </p>
                      </div>
                      <div className="pvt-ticket-features">
                        <span className="pvt-ticket-feat-item"><Flame size={12} className="text-red-500" /> VIP Access</span>
                        <span className="pvt-ticket-feat-item"><Music size={12} className="text-gold-light" /> Dedicated DJ</span>
                        <span className="pvt-ticket-feat-item"><MapPin size={12} className="text-emerald-400" /> GV Mall, Patna</span>
                      </div>
                    </div>
                    <div className="pvt-ticket-stub">
                      <div className="pvt-ticket-price-wrap">
                        <span className="pvt-ticket-price-lbl">EXCLUSIVE RATE</span>
                        <div className="pvt-ticket-price">₹1,000<span>/hr</span></div>
                      </div>
                      <span className="pvt-ticket-badge">VIP PASS</span>
                    </div>
                  </div>
                </BorderGlow>
              </div>

              {/* Luxury Experience Details */}
              <div className="pvt-specs-section">
                <div className="pvt-specs-header">
                  <span className="pvt-specs-subtitle">EXPERIENCE STANDARDS</span>
                  <h2 className="pvt-specs-title londrina-shadow-regular text-gold-gradient">THE SUITE SPECIFICATIONS</h2>
                </div>
                
                <div className="pvt-specs-list">
                  <div className="pvt-spec-row">
                    <div className="pvt-spec-meta">
                      <span className="pvt-spec-num">01</span>
                      <h3 className="pvt-spec-name">VIP CLUBROOM EXPERIENCE</h3>
                    </div>
                    <p className="pvt-spec-desc">
                      A completely private, air-conditioned acoustic sanctuary designed for high-profile gatherings. Featuring custom LED atmospheric lighting controls, premium leather seating, and multi-screen visual projection setups.
                    </p>
                  </div>

                  <div className="pvt-spec-row pvt-spec-highlight">
                    <div className="pvt-spec-meta">
                      <span className="pvt-spec-num text-red-500">02</span>
                      <h3 className="pvt-spec-name text-red-500">WEEKEND CLUB EXCLUSION</h3>
                    </div>
                    <p className="pvt-spec-desc">
                      To preserve public club transitions, private space rentals are <strong>unavailable on Saturdays and Sundays after 6:00 PM</strong>. All weekend reservations must conclude strictly before this threshold.
                    </p>
                  </div>

                  <div className="pvt-spec-row">
                    <div className="pvt-spec-meta">
                      <span className="pvt-spec-num">03</span>
                      <h3 className="pvt-spec-name">AUDIO-VISUAL AUTONOMY</h3>
                    </div>
                    <p className="pvt-spec-desc">
                      Full control of high-definition professional sound systems and media players. Seamlessly connect your custom playlists, accompanied by a dedicated service team on standby to fulfill all gastronomic requests.
                    </p>
                  </div>
                </div>
              </div>

              {/* Premium Book Now CTA Section */}
              <div className="pvt-book-now-section" ref={bookNowRef}>
                <BorderGlow
                  edgeSensitivity={20}
                  glowColor="349 84 54"
                  backgroundColor="transparent"
                  borderRadius={24}
                  glowRadius={35}
                  glowIntensity={1.5}
                  coneSpread={25}
                  animated={true}
                  colors={['#D72638', '#FFD700', '#151515']}
                  className="w-full max-w-[750px] mx-auto"
                >
                  <div className="pvt-book-cta-card">
                    <h2 className="londrina-shadow-regular text-gold-gradient">RESERVE YOUR SPACE</h2>
                    <p className="pvt-book-cta-desc">
                      Ready to host Patna's most legendary private party? Book your preferred slot instantly with a secure deposit via Razorpay.
                    </p>
                    <button 
                      onClick={() => {
                        setIsBookModalOpen(true);
                        setBookingStep(1);
                        setSelectedDate(null);
                        setSelectedTimeSlot(null);
                      }}
                      className="pvt-book-btn-primary"
                    >
                      Book Now
                    </button>
                  </div>
                </BorderGlow>
              </div>

              {/* Any Queries Contact Section */}
              <div className="pvt-queries-section">
                <h2 className="londrina-shadow-regular text-gold-gradient">ANY QUERIES?</h2>
                <p className="pvt-queries-desc">
                  Have questions about private bookings, custom menus, theme setups, or reservations? Get in touch with us directly.
                </p>
                <div className="pvt-queries-actions">
                  <a href="tel:+919241221332" className="pvt-queries-btn pvt-queries-call">
                    <Phone size={16} />
                    <span>Call +91 92412 21332</span>
                  </a>
                  <a href="https://wa.me/919241221332" target="_blank" rel="noopener noreferrer" className="pvt-queries-btn pvt-queries-message">
                    <MessageCircle size={16} />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
      </AnimatePresence>

      {/* Razorpay Script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Book Now Modal */}
      <AnimatePresence>
        {isBookModalOpen && (
          <div className="pvt-book-overlay">
            <motion.div
              className="pvt-book-backdrop"
              onClick={() => !paying && setIsBookModalOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="pvt-book-modal"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="pvt-modal-mobile-handle" />
              <button className="pvt-book-close" onClick={() => !paying && setIsBookModalOpen(false)}>×</button>

              <AnimatePresence mode="wait">
              {bookingStep === 1 && (
                <motion.div
                  key="step-1"
                  className="pvt-modal-step"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h2 className="text-gold-gradient londrina-shadow-regular">SELECT DATE</h2>
                  <p className="pvt-step-desc">Choose a date for your celebration</p>
                  
                  <div className="pvt-modal-calendar">
                    <div className="calendar-weekdays">
                      {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((wd) => (
                        <div key={wd} className="weekday-label">{wd}</div>
                      ))}
                    </div>
                    <div className="calendar-days-grid">
                      {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                        <div key={`empty-${i}`} className="calendar-day-cell empty" />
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
                              setSelectedTimeSlot(null);
                              setBookingStep(2);
                            }}
                            disabled={isPast}
                            className={`calendar-day-cell ${isSelected ? 'selected' : ''} ${isPast ? 'disabled-day' : ''}`}
                          >
                            {dayNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {bookingStep === 2 && (
                <motion.div
                  key="step-2"
                  className="pvt-modal-step"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="pvt-modal-step-header">
                    <button className="pvt-step-back" onClick={() => setBookingStep(1)}>
                      <ArrowLeft size={12} />
                      <span>Change Date</span>
                    </button>
                    <span className="pvt-step-date-indicator">
                      {selectedDate?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <h2 className="text-gold-gradient londrina-shadow-regular">CUSTOM TIME</h2>
                  <p className="pvt-step-desc">
                    {isWeekend(selectedDate) 
                      ? 'Note: Weekend evening bookings from 6:00 PM onwards are blocked.'
                      : 'Choose your custom start time and duration'}
                  </p>

                  <div className="pvt-custom-time-picker">

                    {/* Premium Visual Hourly Timeline — Tap to select start time */}
                    <div className="pvt-timeline-container mb-4">
                      <label className="mb-3 block text-center text-sm font-semibold tracking-wider text-gold-light" style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#FFD700', textTransform: 'uppercase' }}>
                        TAP A SLOT TO SELECT START TIME
                      </label>
                      {loadingBookings ? (
                        <div className="pvt-timeline-loading">
                          <div className="pvt-spinner" />
                          <span>Scanning reservation registry...</span>
                        </div>
                      ) : (
                        <div className="pvt-timeline-grid">
                          {(isWeekend(selectedDate)
                            ? [12, 13, 14, 15, 16, 17]
                            : [12, 13, 14, 15, 16, 17, 18, 19, 20, 21]
                          ).map((h) => {
                            const hourLabel = h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;
                            const nextHour = h + 1;
                            const nextHourLabel = nextHour === 12 ? '12 PM' : nextHour > 12 ? `${nextHour - 12} PM` : `${nextHour} AM`;
                            
                            // Convert hour number to time string for selection
                            const hourToTimeStr = h === 12 ? '12:00 PM' : h > 12 ? `${h - 12}:00 PM` : `${h}:00 AM`;
                            
                            // Check if h is booked
                            const parsedBookings = existingBookings.map(b => parseTimeSlot(b.timeSlot)).filter(Boolean);
                            const isHourBooked = parsedBookings.some(b => h >= b.startHour && h < b.endHour);
                            
                            // Check if h is in user's selection
                            const userStart = times24[customStartTime] || 12;
                            const userEnd = userStart + customDuration;
                            const isHourSelected = !isHourBooked && h >= userStart && h < userEnd;
                            
                            let cellClass = 'timeline-cell-available';
                            let statusText = 'Available';
                            if (isHourBooked) {
                              cellClass = 'timeline-cell-booked';
                              statusText = 'Occupied';
                            } else if (isHourSelected) {
                              cellClass = 'timeline-cell-selected';
                              statusText = 'Selected';
                            }
                            
                            const isClickable = !isHourBooked;
                            
                            return (
                              <div
                                key={h}
                                className={`pvt-timeline-cell ${cellClass} ${isClickable ? 'timeline-cell-clickable' : ''}`}
                                onClick={() => {
                                  if (isClickable) {
                                    setCustomStartTime(hourToTimeStr);
                                  }
                                }}
                                role={isClickable ? 'button' : undefined}
                                tabIndex={isClickable ? 0 : undefined}
                              >
                                <span className="cell-time">{hourLabel} - {nextHourLabel}</span>
                                <span className="cell-status">{isClickable && !isHourSelected ? 'Tap to select' : statusText}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="pvt-form-group mb-6">
                      <label className="mb-2 block">Select Duration</label>
                      <div className="pvt-duration-selector">
                        <button
                          type="button"
                          onClick={() => setCustomDuration(d => Math.max(1, d - 1))}
                          disabled={customDuration <= 1 || getAvailableInfoForStart(customStartTime, selectedDate).isBooked}
                          className="pvt-dur-btn"
                        >
                          −
                        </button>
                        <span className="pvt-dur-val">{customDuration} Hour{customDuration > 1 ? 's' : ''}</span>
                        <button
                          type="button"
                          onClick={() => setCustomDuration(d => Math.min(getMaxDuration(customStartTime, selectedDate), d + 1))}
                          disabled={customDuration >= getMaxDuration(customStartTime, selectedDate) || getAvailableInfoForStart(customStartTime, selectedDate).isBooked}
                          className="pvt-dur-btn"
                        >
                          +
                        </button>
                      </div>
                      <span className="pvt-dur-limit-hint mt-2 block text-center">
                        Max duration for this start time: {getMaxDuration(customStartTime, selectedDate)} hour{getMaxDuration(customStartTime, selectedDate) > 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="pvt-time-preview">
                      <div className="pvt-preview-row">
                        <span className="lbl">Timeline</span>
                        <span className="val">{customStartTime} to {getEndTimeStr(customStartTime, customDuration)}</span>
                      </div>
                      <div className="pvt-preview-row">
                        <span className="lbl">Total Duration</span>
                        <span className="val">{customDuration} Hour{customDuration > 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTimeSlot({
                          label: `${customStartTime} - ${getEndTimeStr(customStartTime, customDuration)}`,
                          hours: customDuration
                        });
                        setBookingStep(3);
                      }}
                      disabled={getAvailableInfoForStart(customStartTime, selectedDate).isBooked || getAvailableInfoForStart(customStartTime, selectedDate).maxDuration <= 0}
                      className="pvt-time-next-btn"
                      style={(getAvailableInfoForStart(customStartTime, selectedDate).isBooked || getAvailableInfoForStart(customStartTime, selectedDate).maxDuration <= 0) ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                    >
                      Next: Enter Details
                    </button>
                  </div>
                </motion.div>
              )}

              {bookingStep === 3 && (
                <motion.div
                  key="step-3"
                  className="pvt-modal-step"
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="pvt-modal-step-header">
                    <button className="pvt-step-back" onClick={() => setBookingStep(2)}>
                      <ArrowLeft size={12} />
                      <span>Change Slot</span>
                    </button>
                    <span className="pvt-step-date-indicator">
                      {selectedDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {selectedTimeSlot?.label}
                    </span>
                  </div>
                  <h2 className="text-gold-gradient londrina-shadow-regular">BOOKING DETAILS</h2>
                  <p className="pvt-step-desc">Enter details to secure your slot</p>

                  <div className="pvt-details-form">
                    <div className="pvt-form-group">
                      <label>Your Name</label>
                      <input
                        type="text"
                        value={bookingForm.name}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="what is your name?"
                        disabled={paying}
                      />
                    </div>

                    <div className="pvt-form-group">
                      <label>Your Number</label>
                      <input
                        type="tel"
                        value={bookingForm.phone}
                        onChange={(e) => {
                          const onlyDigits = e.target.value.replace(/\D/g, '');
                          setBookingForm(prev => ({ ...prev, phone: onlyDigits.slice(0, 10) }));
                        }}
                        placeholder="what is your number?"
                        maxLength={10}
                        disabled={paying}
                      />
                    </div>

                    <div className="pvt-price-summary">
                      <div className="pvt-summary-row">
                        <span>Deposit Rate</span>
                        <span>₹1,000 / hr</span>
                      </div>
                      <div className="pvt-summary-row">
                        <span>Duration</span>
                        <span>{selectedTimeSlot?.hours} Hour{selectedTimeSlot?.hours > 1 ? 's' : ''}</span>
                      </div>
                      <div className="pvt-summary-row total">
                        <span>Total Amount</span>
                        <span className="text-gold-gradient font-extrabold">
                          ₹{((selectedTimeSlot?.hours || 1) * 1000).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handlePayment}
                      disabled={paying || !bookingForm.name.trim() || bookingForm.phone.length !== 10}
                      className="pvt-modal-pay-btn"
                    >
                      {paying ? 'Processing...' : `Pay & Reserve Slot`}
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
