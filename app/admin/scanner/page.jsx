'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Camera, 
  Keyboard, 
  AlertCircle, 
  Calendar, 
  Users, 
  MapPin, 
  Sparkles, 
  User, 
  Phone, 
  Mail, 
  Clock, 
  RefreshCw,
  CheckCircle,
  XCircle,
  FlipHorizontal
} from 'lucide-react';
import Link from 'next/link';
import './Scanner.css';

export default function UniversalScannerPage() {
  const [mode, setMode] = useState('scanner'); // 'scanner' or 'manual'
  const [manualId, setManualId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);
  
  // Camera/Scanner state
  const [scannerActive, setScannerActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' (back) or 'user' (front)
  const [cameraError, setCameraError] = useState('');
  
  const scannerRef = useRef(null);
  const verifyLockRef = useRef(false);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      // Synchronous track release helper to immediately free camera
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
      } catch (err) {
        console.warn('Error during scanner stop execution:', err);
      }
      scannerRef.current = null;
    }
    setScannerActive(false);
    setIsStarting(false);
  }, []);

  const startScanner = useCallback(async () => {
    if (scannerRef.current || isStarting) return;
    setIsStarting(true);
    setCameraError('');

    try {
      const { Html5Qrcode } = await import('html5-qrcode');

      // Double check container exists in DOM before building
      const container = document.getElementById('qr-reader');
      if (!container) {
        setIsStarting(false);
        return;
      }

      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: facingMode },
        {
          fps: 15,
          qrbox: (width, height) => {
            const minSize = Math.min(width, height);
            const boxSize = Math.floor(minSize * 0.7); // 70% of stream width
            return { width: boxSize, height: boxSize };
          },
          aspectRatio: 1.0,
        },
        async (decodedText) => {
          // Instantly lock and handle verify to prevent duplicate parallel requests
          if (verifyLockRef.current) return;
          verifyLockRef.current = true;
          
          if (navigator.vibrate) navigator.vibrate(80);
          
          // Stop scanner asynchronously but don't await to block visual response
          stopScanner();
          
          await handleVerify(decodedText.trim());
          verifyLockRef.current = false;
        },
        () => {
          // Scan frame skipped - ignore
        }
      );

      setScannerActive(true);
    } catch (err) {
      console.error('Html5Qrcode scanner startup error:', err);
      setCameraError('Camera access denied or blockaded by another app.');
      setScannerActive(false);
    } finally {
      setIsStarting(false);
    }
  }, [facingMode, isStarting, stopScanner]);

  // Handle active states of scanner
  useEffect(() => {
    if (mode === 'scanner' && !result) {
      // Delay start by 100ms to allow DOM transitions to settle
      const timer = setTimeout(() => {
        startScanner();
      }, 150);
      return () => clearTimeout(timer);
    } else {
      stopScanner();
    }
  }, [mode, result, facingMode, startScanner, stopScanner]);

  // Universal Verification API
  const handleVerify = async (scannedText) => {
    if (!scannedText || verifying) return;
    setVerifying(true);
    setResult(null);

    const isMongooseId = /^[0-9a-fA-F]{24}$/.test(scannedText);
    const isReservationShortId = /^(TB|PL)\d{4}$/i.test(scannedText);
    const isReservationQuery = isMongooseId || isReservationShortId;

    try {
      if (isReservationQuery) {
        // 1. Fetch Reservation details
        const res = await fetch(`/api/reservations/${scannedText}`);
        const data = await res.json();
        
        if (data.success && data.reservation) {
          setResult({
            type: 'reservation',
            data: data.reservation,
            status: data.reservation.status,
            message: `Reservation resolved successfully.`
          });
          if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        } else {
          setResult({
            type: 'invalid',
            message: data.error || 'Reservation key not found in Restro database.'
          });
          if (navigator.vibrate) navigator.vibrate(200);
        }
      } else {
        // 2. Fetch Event Ticket details (try original first, then fallback to lowercase)
        let res = await fetch(`/api/tickets/${scannedText}`);
        let data = await res.json();

        if (!data.success) {
          res = await fetch(`/api/tickets/${scannedText.toLowerCase()}`);
          data = await res.json();
        }

        if (data.success && data.ticket) {
          setResult({
            type: 'ticket',
            data: data.ticket,
            status: data.ticket.status,
            message: `Event VIP Pass resolved successfully.`
          });
          if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        } else {
          setResult({
            type: 'invalid',
            message: data.error || 'Ticket signature verification failed.'
          });
          if (navigator.vibrate) navigator.vibrate(200);
        }
      }
    } catch (err) {
      console.error('Scanner verification API error:', err);
      setResult({
        type: 'error',
        message: 'Database query timeout. Verify connection status.'
      });
    } finally {
      setVerifying(false);
    }
  };

  // Reservation Check-In Status Updater
  const handleUpdateReservationStatus = async (newStatus) => {
    if (!result?.data?._id || verifying) return;
    setVerifying(true);

    try {
      const res = await fetch('/api/reservations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: result.data._id,
          status: newStatus
        })
      });
      const data = await res.json();
      
      if (data.success) {
        setResult(prev => ({
          ...prev,
          status: newStatus,
          data: { ...prev.data, status: newStatus },
          message: `Status updated successfully to: ${newStatus.toUpperCase()}`
        }));
        if (navigator.vibrate) navigator.vibrate(100);
      } else {
        alert(data.error || 'Failed to update reservation status.');
      }
    } catch (err) {
      console.error('Error updating reservation:', err);
    } finally {
      setVerifying(false);
    }
  };

  // Ticket check-in action
  const handleCheckInTicket = async () => {
    if (!result?.data?.ticketId || verifying) return;
    setVerifying(true);

    try {
      const res = await fetch('/api/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: result.data.ticketId,
          action: 'checkin'
        })
      });
      const data = await res.json();
      
      if (data.success) {
        setResult(prev => ({
          ...prev,
          status: 'used',
          data: { ...prev.data, status: 'used' },
          message: 'VIP ticket confirmed! Check-in successful.'
        }));
        if (navigator.vibrate) navigator.vibrate(100);
      } else {
        alert(data.error || 'Failed to complete ticket check-in.');
      }
    } catch (err) {
      console.error('Error checking-in ticket:', err);
    } finally {
      setVerifying(false);
    }
  };

  const toggleCameraLens = () => {
    stopScanner().then(() => {
      setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
    });
  };

  const clearResult = () => {
    setResult(null);
    setManualId('');
    verifyLockRef.current = false;
  };

  return (
    <div className="admin-scanner-page">
      {/* Mobile-Friendly Tactical Header */}
      <div className="scanner-header flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link 
            href="/admin" 
            className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900 transition-colors active:scale-95 cursor-pointer shadow-sm"
            onClick={stopScanner}
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="text-left">
            <p className="text-[8px] text-zinc-500 tracking-[0.2em] font-black uppercase leading-none mb-1">
              SECURE HQ GATEWAY
            </p>
            <h1 className="text-zinc-900 text-lg font-black uppercase tracking-wider leading-none">
              Pass Verifier
            </h1>
          </div>
        </div>

        {/* Live operational indicators */}
        <div className="flex items-center gap-2">
          {mode === 'scanner' && !result && (
            <button 
              onClick={toggleCameraLens}
              className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-650 hover:text-zinc-900 active:scale-95 transition-colors shadow-sm cursor-pointer"
              title="Flip Camera Lens"
            >
              <FlipHorizontal size={14} className={isStarting ? 'animate-spin' : ''} />
            </button>
          )}
          <span className="scanner-beacon text-[7px] font-bold bg-red-50 border border-red-200 text-red-600 px-2.5 py-1 rounded-full uppercase tracking-widest flex items-center gap-1.5 leading-none">
            <span className="beacon-ping"></span> Live Feed
          </span>
        </div>
      </div>

      {/* Mode Switches - optimized for touch thumbs */}
      <div className="scanner-tab-bar mb-6">
        <button
          onClick={() => {
            setMode('scanner');
            clearResult();
          }}
          className={`scanner-tab-btn ${mode === 'scanner' ? 'active' : ''}`}
        >
          <Camera size={13} />
          <span>Camera Node</span>
        </button>
        <button
          onClick={() => {
            setMode('manual');
            clearResult();
          }}
          className={`scanner-tab-btn ${mode === 'manual' ? 'active' : ''}`}
        >
          <Keyboard size={13} />
          <span>Manual Input</span>
        </button>
      </div>

      {/* Interactive Scan Frame / Content Area */}
      <div className="scanner-viewport-container max-w-md mx-auto">
        <AnimatePresence mode="wait">
          
          {/* A. ACTIVE CAMERA RUNNING */}
          {mode === 'scanner' && !result && (
            <motion.div
              key="camera-stream"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative aspect-square w-full rounded-4xl border border-zinc-200 bg-zinc-50 overflow-hidden flex flex-col items-center justify-center shadow-lg"
            >
              <div id="qr-reader" className="w-full h-full" />
              
              {/* Tactical Viewfinder brackets */}
              <span className="viewfinder-corner top-left"></span>
              <span className="viewfinder-corner top-right"></span>
              <span className="viewfinder-corner bottom-left"></span>
              <span className="viewfinder-corner bottom-right"></span>

              {/* Animated HUD Elements */}
              {scannerActive && (
                <>
                  <div className="scanner-laser" />
                  <div className="viewfinder-aim"></div>
                  <p className="absolute bottom-5 text-[8px] font-bold text-zinc-650 uppercase tracking-[0.25em] z-10 bg-white/95 px-3.5 py-1.5 rounded-full border border-zinc-200 shadow-xs select-none">
                    Align QR inside boundary
                  </p>
                </>
              )}

              {/* Camera access/loading states */}
              {!scannerActive && !cameraError && (
                <div className="absolute inset-0 bg-zinc-50 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <div className="w-8 h-8 border-2 border-t-transparent border-red-500 rounded-full animate-spin"></div>
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest animate-pulse">
                    Connecting to Camera Lens...
                  </p>
                </div>
              )}

              {/* Camera Error Display */}
              {cameraError && (
                <div className="absolute inset-0 bg-zinc-50 flex flex-col items-center justify-center gap-4 p-6 text-center z-20 border border-red-100 rounded-4xl">
                  <AlertCircle className="text-red-500" size={32} />
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider mb-1">
                      Camera Initialization Failed
                    </h3>
                    <p className="text-[10.5px] text-zinc-650 leading-relaxed max-w-[240px] mx-auto">
                      {cameraError} Check system permissions or switch camera.
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      stopScanner().then(() => startScanner());
                    }}
                    className="px-4 py-2 bg-white border border-zinc-200 text-zinc-700 font-bold uppercase tracking-widest text-[9px] rounded-xl flex items-center gap-1.5 hover:text-zinc-900 hover:bg-zinc-50 transition-all cursor-pointer shadow-xs"
                  >
                    <RefreshCw size={11} /> Retry Lens
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* B. MANUAL ENTRY SCREEN */}
          {mode === 'manual' && !result && (
            <motion.div
              key="manual-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border border-zinc-200 rounded-4xl p-6 text-center shadow-md flex flex-col gap-4"
            >
              <div className="text-left">
                <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block mb-2">
                  System ID / Signature Key
                </label>
                <input
                  type="text"
                  value={manualId}
                  onChange={(e) => setManualId(e.target.value.trim())}
                  placeholder="e.g. 6a11db... or TC-1234"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3.5 text-zinc-900 placeholder-zinc-400 text-xs font-medium focus:outline-none focus:border-red-500 focus:bg-white transition-all font-mono"
                  onKeyDown={(e) => e.key === 'Enter' && handleVerify(manualId)}
                />
              </div>
              <button
                onClick={() => handleVerify(manualId)}
                disabled={!manualId || verifying}
                className="w-full py-3.5 bg-gold text-white font-extrabold rounded-xl text-[10px] uppercase tracking-widest hover:bg-gold-dark active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer shadow-sm shadow-red-500/10"
              >
                {verifying ? 'Verifying...' : 'Establish Verification'}
              </button>
            </motion.div>
          )}

          {/* C. SCANNED VERIFICATION RESULTS */}
          {result && (
            <motion.div
              key="verify-results"
              initial={{ opacity: 0, scale: 0.98, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -15 }}
              className="w-full"
            >
              {/* Invalid results display */}
              {result.type === 'invalid' && (
                <div className="bg-red-50/50 border border-red-100 rounded-4xl p-8 text-center flex flex-col items-center shadow-md">
                  <XCircle className="text-red-500 mb-4 animate-bounce" size={42} />
                  <h3 className="text-zinc-900 text-base font-black uppercase tracking-wider mb-2">
                    Invalid Credentials
                  </h3>
                  <p className="text-[11px] text-zinc-655 max-w-[280px] leading-relaxed mb-6 font-semibold">
                    {result.message}
                  </p>
                  <button 
                    onClick={clearResult} 
                    className="w-full py-3.5 bg-red-600 hover:bg-red-700 rounded-xl text-[10px] font-black uppercase tracking-widest text-white active:scale-[0.98] transition-all cursor-pointer shadow-sm shadow-red-600/10"
                  >
                    Scan Next Pass
                  </button>
                </div>
              )}

              {/* Dynamic Error Status */}
              {result.type === 'error' && (
                <div className="bg-white border border-red-100 rounded-4xl p-8 text-center flex flex-col items-center shadow-md">
                  <AlertCircle className="text-red-400 mb-4" size={40} />
                  <h3 className="text-zinc-900 text-sm font-bold uppercase tracking-wider mb-1">
                    System Interlock Error
                  </h3>
                  <p className="text-xs text-zinc-655 mb-6 font-medium">
                    {result.message}
                  </p>
                  <button 
                    onClick={clearResult} 
                    className="px-6 py-3 bg-zinc-100 border border-zinc-200 hover:bg-zinc-200 rounded-xl text-[9px] font-bold uppercase tracking-widest text-zinc-800 active:scale-95 transition-all cursor-pointer shadow-xs"
                  >
                    Reset Console
                  </button>
                </div>
              )}

              {/* ── 1. TABLE/SPACE RESERVATION VIEW ── */}
              {result.type === 'reservation' && (
                <div className="bg-white border border-zinc-200 rounded-[2.25rem] p-5 md:p-6 flex flex-col gap-4 relative overflow-hidden shadow-md">
                  <div className="text-center pb-4 border-b border-zinc-100 mb-1">
                    <span className="text-[8px] font-black tracking-[0.25em] text-gold uppercase block">
                      RESOLVED SEATING PASS
                    </span>
                    <h2 className="text-lg font-black text-zinc-900 uppercase tracking-wider mt-1.5 leading-none">
                      {result.data.bookingType === 'table' ? 'Table Reservation' : 'Private Lounge Booking'}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3.5 bg-zinc-50 p-4 rounded-2xl border border-zinc-150">
                    <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-gold">
                      <User size={16} />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <span className="text-[7.5px] font-black text-zinc-500 uppercase tracking-widest leading-none block mb-0.5">
                        Lead Guest Name
                      </span>
                      <h3 className="text-sm font-black text-zinc-900 uppercase tracking-tight truncate leading-none mt-1">
                        {result.data.name}
                      </h3>
                      <p className="text-[8px] text-gold font-black uppercase tracking-widest mt-1.5 leading-none">
                        KEY: #{result.data._id.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-4 gap-x-5 text-left border-y border-zinc-150 py-5">
                    <DetailItem label="Guest Phone" icon={<Phone size={10} />} value={result.data.phone} />
                    {/* <DetailItem label="Email Addr" icon={<Mail size={10} />} value={result.data.email} /> */}
                    <DetailItem label="Reserved Date" icon={<Calendar size={10} />} value={new Date(result.data.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} />
                    <DetailItem label="Time Interval" icon={<Clock size={10} />} value={result.data.timeSlot} />
                    <DetailItem label="Seating Size" icon={<Users size={10} />} value={`${result.data.guestsCount} Guest(s)`} />
                    <DetailItem label="Table Map" icon={<MapPin size={10} />} value={result.data.tableNumber || 'Assigned Table'} />
                    <DetailItem label="Restro Zone" icon={<MapPin size={10} />} value={result.data.zoneName || 'Main Floor'} />
                    <DetailItem label="Special Msg" icon={<Sparkles size={10} />} value={result.data.specialRequests || 'No special requests'} />
                  </div>

                  <div className="flex flex-col gap-2.5 mt-1">
                    <div className="flex items-center justify-between bg-zinc-50 p-3.5 rounded-xl border border-zinc-150">
                      <span className="text-[8.5px] font-black text-zinc-500 uppercase tracking-widest">
                        Verification Status
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                        result.status === 'completed' 
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : result.status === 'cancelled'
                          ? 'bg-red-50 border-red-200 text-red-700'
                          : 'bg-amber-50 border-amber-200 text-amber-700'
                      }`}>
                        {result.status}
                      </span>
                    </div>

                    {/* Operational Controls for seating */}
                    {result.status === 'confirmed' && (
                      <button
                        onClick={() => handleUpdateReservationStatus('completed')}
                        className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all duration-200 active:scale-[0.98] cursor-pointer shadow-sm shadow-emerald-600/10"
                      >
                        ✓ Confirm Guest Seating
                      </button>
                    )}

                    {result.status !== 'cancelled' && result.status !== 'completed' && (
                      <button
                        onClick={() => handleUpdateReservationStatus('cancelled')}
                        className="w-full py-3.5 bg-transparent hover:bg-red-50 border border-red-200 text-red-600 font-extrabold text-[9px] uppercase tracking-widest rounded-xl transition-all duration-200 active:scale-[0.98] cursor-pointer"
                      >
                        ✕ Cancel Reservation
                      </button>
                    )}

                    <button 
                      onClick={clearResult} 
                      className="w-full py-3.5 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 rounded-xl text-[9px] font-bold uppercase tracking-widest text-zinc-700 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Verify Next Code
                    </button>
                  </div>
                </div>
              )}

              {/* ── 2. EVENT TICKET PASS VIEW ── */}
              {result.type === 'ticket' && (
                <div className="bg-white border border-zinc-200 rounded-[2.25rem] p-5 md:p-6 flex flex-col gap-4 relative overflow-hidden shadow-md">
                  
                  <div className="text-center pb-4 border-b border-zinc-100 mb-1">
                    <span className="text-[8px] font-black tracking-[0.25em] text-gold uppercase block">
                      RESOLVED PASS MATCH
                    </span>
                    <h2 className="text-lg font-black text-zinc-900 uppercase tracking-wider mt-1.5 leading-none">
                      Event Entrance Pass
                    </h2>
                  </div>

                  <div className="flex items-center gap-3.5 bg-zinc-50 p-4 rounded-2xl border border-zinc-150">
                    <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-gold">
                      <Sparkles size={16} />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <span className="text-[7.5px] font-black text-zinc-500 uppercase tracking-widest leading-none block mb-0.5">
                        Club Event Name
                      </span>
                      <h3 className="text-sm font-black text-zinc-900 uppercase tracking-tight truncate leading-none mt-1">
                        {result.data.eventName || result.data.eventId?.name || 'Premium Club Event'}
                      </h3>
                      <p className="text-[8px] text-gold font-black uppercase tracking-widest mt-1.5 leading-none">
                        TICKET ID: #{result.data.ticketId.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-4 gap-x-5 text-left border-y border-zinc-150 py-5">
                    <DetailItem label="Guest Name" icon={<User size={10} />} value={result.data.customerName} />
                    <DetailItem label="Guest Phone" icon={<Phone size={10} />} value={result.data.customerPhone} />
                    <DetailItem label="Event Date" icon={<Calendar size={10} />} value={new Date(result.data.eventDate || result.data.bookingDate || result.data.eventId?.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} />
                    <DetailItem label="Stag Count (Male)" icon={<Users size={10} />} value={result.data.maleCount} />
                    <DetailItem label="Girls Count (Female)" icon={<Users size={10} />} value={result.data.femaleCount} />
                    <DetailItem label="Total Guests" icon={<Users size={10} />} value={`${result.data.numberOfPeople} Guest(s)`} />
                    <DetailItem label="Verified Paid" icon={<Sparkles size={10} />} value={`₹${result.data.totalAmount?.toLocaleString('en-IN')}`} />
                    <DetailItem label="Checked In At" icon={<Clock size={10} />} value={result.data.checkedInAt ? new Date(result.data.checkedInAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Not Checked In'} />
                  </div>

                  <div className="flex flex-col gap-2.5 mt-1">
                    <div className="flex items-center justify-between bg-zinc-50 p-3.5 rounded-xl border border-zinc-150">
                      <span className="text-[8.5px] font-black text-zinc-500 uppercase tracking-widest">
                        Pass Validity Status
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                        result.status === 'used' || result.status === 'checked_in'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}>
                        {result.status}
                      </span>
                    </div>

                    {/* Ticket Check-In actions */}
                    {(result.status === 'active' || result.status === 'confirmed') && (
                      <button
                        onClick={handleCheckInTicket}
                        className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all duration-200 active:scale-[0.98] cursor-pointer shadow-sm shadow-red-600/10"
                      >
                        ✓ Authorize Event Entrance
                      </button>
                    )}

                    <button 
                      onClick={clearResult} 
                      className="w-full py-3.5 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 rounded-xl text-[9px] font-bold uppercase tracking-widest text-zinc-700 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Verify Next Pass
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function DetailItem({ label, icon, value }) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <span className="text-[8.5px] font-extrabold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5 select-none">
        {icon}
        {label}
      </span>
      <span className="text-[12px] font-black text-zinc-800 tracking-wide truncate mt-0.5 uppercase">
        {value !== undefined && value !== null && value !== '' ? String(value) : 'N/A'}
      </span>
    </div>
  );
}
