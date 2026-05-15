'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './TicketsConfirmer.css';

export default function TicketsConfirmerPage() {
  const [mode, setMode] = useState('manual'); // 'scanner' or 'manual'
  const [manualId, setManualId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);
  const [scannerActive, setScannerActive] = useState(false);
  const videoRef = useRef(null);
  const scannerRef = useRef(null);
  const streamRef = useRef(null);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const stopScanner = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scannerRef.current) {
      try {
        scannerRef.current.stop();
      } catch {}
      scannerRef.current = null;
    }
    setScannerActive(false);
  }, []);

  const startScanner = useCallback(async () => {
    try {
      const { Html5Qrcode } = await import('html5-qrcode');

      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 4 / 3,
        },
        (decodedText) => {
          // QR code detected
          handleVerify(decodedText.trim());
          stopScanner();
        },
        () => {
          // Scan error (no QR found in this frame) - ignore
        }
      );

      setScannerActive(true);
    } catch (err) {
      console.error('Scanner error:', err);
      alert('Unable to start camera. Please check permissions or try manual entry.');
    }
  }, []);

  const handleVerify = useCallback(async (ticketId) => {
    if (!ticketId || verifying) return;
    setVerifying(true);
    setResult(null);

    try {
      const res = await fetch('/api/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId }),
      });

      const data = await res.json();

      if (data.success) {
        setResult({
          type: data.status === 'checked_in' ? 'checked_in' : 'valid',
          ticket: data.ticket,
          message: data.message || 'Ticket is valid',
        });
      } else {
        setResult({
          type: data.status || 'invalid',
          ticket: data.ticket || null,
          message: data.error || 'Verification failed',
        });
      }
    } catch (err) {
      setResult({
        type: 'error',
        message: 'Network error — please try again',
      });
    } finally {
      setVerifying(false);
    }
  }, [verifying]);

  const handleCheckIn = useCallback(async () => {
    if (!result?.ticket?.ticketId) return;
    setVerifying(true);

    try {
      const res = await fetch('/api/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: result.ticket.ticketId,
          action: 'checkin',
        }),
      });

      const data = await res.json();

      if (data.success) {
        setResult({
          type: 'checked_in',
          ticket: data.ticket,
          message: data.message,
        });
      } else {
        setResult({
          type: data.status || 'error',
          ticket: data.ticket || result.ticket,
          message: data.error,
        });
      }
    } catch {
      setResult(prev => ({
        ...prev,
        type: 'error',
        message: 'Network error during check-in',
      }));
    } finally {
      setVerifying(false);
    }
  }, [result]);

  const clearResult = () => {
    setResult(null);
    setManualId('');
  };

  const getResultCardClass = () => {
    if (!result) return '';
    switch (result.type) {
      case 'valid': return 'success';
      case 'checked_in': return 'success';
      case 'used': return 'warning';
      case 'cancelled':
      case 'expired':
      case 'invalid':
      case 'error':
        return 'error';
      default: return '';
    }
  };

  const getResultIcon = () => {
    switch (result?.type) {
      case 'valid': return '✓';
      case 'checked_in': return '✓';
      case 'used': return '⚠';
      case 'cancelled': return '✕';
      case 'expired': return '⏰';
      case 'invalid': return '✕';
      case 'error': return '!';
      default: return '?';
    }
  };

  const getResultTitle = () => {
    switch (result?.type) {
      case 'valid': return 'Valid Ticket';
      case 'checked_in': return 'Checked In Successfully';
      case 'used': return 'Already Used';
      case 'cancelled': return 'Cancelled Ticket';
      case 'expired': return 'Expired Ticket';
      case 'invalid': return 'Invalid Ticket';
      case 'error': return 'Error';
      default: return 'Unknown';
    }
  };

  return (
    <div className="staff-page">
      <div className="staff-container">
        {/* Header */}
        <div className="staff-header">
          <img src="/imgs/magnet-logo-white.svg" alt="Magnet" className="staff-logo" />
          <h1 className="staff-title text-gold-gradient">Ticket Verification</h1>
          <p className="staff-subtitle">Staff Portal</p>
        </div>

        {/* Mode Toggle */}
        <div className="staff-mode-toggle">
          <button
            className={`staff-mode-btn ${mode === 'scanner' ? 'active' : ''}`}
            onClick={() => {
              setMode('scanner');
              if (mode !== 'scanner') stopScanner();
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Scan QR
          </button>
          <button
            className={`staff-mode-btn ${mode === 'manual' ? 'active' : ''}`}
            onClick={() => {
              setMode('manual');
              stopScanner();
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
            Manual Entry
          </button>
        </div>

        {/* Scanner Mode */}
        {mode === 'scanner' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="scanner-container">
              <div id="qr-reader" style={{ width: '100%', height: '100%' }} />
              {!scannerActive && (
                <div className="scanner-placeholder" style={{ position: 'absolute', inset: 0 }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.3 }}>
                    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                  <p>Camera is not active</p>
                  <button className="scanner-start-btn" onClick={startScanner}>
                    Start Scanner
                  </button>
                </div>
              )}
            </div>
            {scannerActive && (
              <button
                className="clear-btn"
                onClick={stopScanner}
                style={{ marginBottom: '1rem' }}
              >
                Stop Scanner
              </button>
            )}
          </motion.div>
        )}

        {/* Manual Mode */}
        {mode === 'manual' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="manual-input-group">
              <input
                type="text"
                className="manual-input"
                placeholder="Enter ticket ID..."
                value={manualId}
                onChange={(e) => setManualId(e.target.value.toLowerCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleVerify(manualId)}
                disabled={verifying}
              />
              <button
                className="manual-verify-btn"
                onClick={() => handleVerify(manualId)}
                disabled={!manualId.trim() || verifying}
              >
                {verifying ? '...' : 'Verify'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Result */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={result.type + result.message}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <div className={`result-card ${getResultCardClass()}`}>
                <div className="result-status">
                  <div className={`result-status-icon ${getResultCardClass()}`}>
                    {getResultIcon()}
                  </div>
                  <div className="result-status-text">
                    <h3>{getResultTitle()}</h3>
                    <p>{result.message}</p>
                  </div>
                </div>

                {result.ticket && (
                  <>
                    <div className="result-details">
                      <div className="result-detail">
                        <span className="result-detail-label">Ticket ID</span>
                        <span className="result-detail-value" style={{ fontFamily: 'monospace', color: 'var(--color-gold)' }}>
                          {result.ticket.ticketId?.toUpperCase()}
                        </span>
                      </div>
                      <div className="result-detail">
                        <span className="result-detail-label">Name</span>
                        <span className="result-detail-value">{result.ticket.customerName}</span>
                      </div>
                      <div className="result-detail">
                        <span className="result-detail-label">People</span>
                        <span className="result-detail-value">
                          {result.ticket.numberOfPeople} {result.ticket.numberOfPeople > 1 ? 'persons' : 'person'}
                        </span>
                      </div>
                      <div className="result-detail">
                        <span className="result-detail-label">Amount</span>
                        <span className="result-detail-value">₹{result.ticket.totalAmount?.toLocaleString('en-IN')}</span>
                      </div>
                      {result.ticket.eventName && (
                        <div className="result-detail">
                          <span className="result-detail-label">Event</span>
                          <span className="result-detail-value">{result.ticket.eventName}</span>
                        </div>
                      )}
                      {result.ticket.eventDate && (
                        <div className="result-detail">
                          <span className="result-detail-label">Date</span>
                          <span className="result-detail-value">
                            {new Date(result.ticket.eventDate).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })}
                          </span>
                        </div>
                      )}
                      {result.ticket.checkedInAt && (
                        <div className="result-detail">
                          <span className="result-detail-label">Checked In At</span>
                          <span className="result-detail-value">
                            {new Date(result.ticket.checkedInAt).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Check-in button — only for valid tickets not yet checked in */}
                    {result.type === 'valid' && result.ticket.status === 'active' && (
                      <button
                        className="checkin-btn"
                        onClick={handleCheckIn}
                        disabled={verifying}
                      >
                        {verifying ? 'Processing...' : '✓ Confirm Check-In'}
                      </button>
                    )}
                  </>
                )}
              </div>

              <button className="clear-btn" onClick={clearResult}>
                Scan / Verify Another
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
