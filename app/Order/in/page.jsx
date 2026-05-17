'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Layers, Check, HelpCircle, ArrowLeft, ArrowRight, Keyboard } from 'lucide-react';
import './dine-in.css';

export default function DineInScannerPage() {
  const router = useRouter();
  const [mode, setMode] = useState('scanner'); // 'scanner' or 'manual'
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [scannerActive, setScannerActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [detectedTable, setDetectedTable] = useState('');
  const scannerRef = useRef(null);

  // Fetch tables for manual fallback
  useEffect(() => {
    fetch('/api/tables')
      .then(r => r.json())
      .then(res => {
        if (res.success) {
          setTables(res.data.sort((a,b) => String(a.tableNumber).localeCompare(String(b.tableNumber))));
        }
      })
      .catch(err => console.error(err));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const stopScanner = useCallback(() => {
    if (scannerRef.current) {
      try {
        scannerRef.current.stop();
      } catch (e) {}
      scannerRef.current = null;
    }
    setScannerActive(false);
  }, []);

  const playSuccessChime = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {}
  };

  const handleDetected = useCallback((rawText) => {
    let tableId = '';
    const trimmedText = rawText.trim();

    if (trimmedText.startsWith('http://') || trimmedText.startsWith('https://')) {
      try {
        const url = new URL(trimmedText);
        const pathParts = url.pathname.split('/').filter(Boolean);
        const mIndex = pathParts.indexOf('m');
        if (mIndex !== -1 && pathParts[mIndex + 1]) {
          tableId = pathParts[mIndex + 1];
        } else {
          tableId = url.searchParams.get('table') || '';
        }
      } catch (e) {
        console.error('URL parse failed, using regex fallback:', e);
      }
    }

    // Fallback if URL parsing didn't find a tableId
    if (!tableId) {
      const match = trimmedText.match(/\/Order\/in\/m\/([^/\?]+)/i);
      if (match && match[1]) {
        tableId = match[1];
      } else {
        const tableParamMatch = trimmedText.match(/[\?&]table=([^&\?]+)/i);
        if (tableParamMatch && tableParamMatch[1]) {
          tableId = tableParamMatch[1];
        } else {
          tableId = trimmedText;
        }
      }
    }

    // Remove any trailing slashes or query parameters from tableId just in case
    tableId = tableId.split('?')[0].split('#')[0].replace(/\/+$/, '').trim();

    if (!tableId) return;

    stopScanner();
    playSuccessChime();
    setDetectedTable(tableId);
    setSuccess(true);

    // Redirect to table order page after 1.5s
    setTimeout(() => {
      router.push(`/Order/in/m/${tableId}`);
    }, 1500);
  }, [router, stopScanner]);

  const startScanner = useCallback(async () => {
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const scanner = new Html5Qrcode('dine-qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 15,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1,
        },
        (text) => {
          handleDetected(text);
        },
        () => {
          // Frame error (standard fallback)
        }
      );

      setScannerActive(true);
    } catch (err) {
      console.error('Camera startup error:', err);
    }
  }, [handleDetected]);

  useEffect(() => {
    if (mode === 'scanner' && !success) {
      startScanner();
    } else {
      stopScanner();
    }
  }, [mode, success, startScanner, stopScanner]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!selectedTable) return;
    playSuccessChime();
    setDetectedTable(selectedTable);
    setSuccess(true);
    setTimeout(() => {
      router.push(`/Order/in/m/${selectedTable}`);
    }, 1500);
  };

  return (
    <div className="dine-scanner-page">
      <button onClick={() => router.push('/Order')} className="scanner-back-btn">
        <ArrowLeft size={16} />
        <span>Exit Dine-In</span>
      </button>

      <div className="scanner-glow-bg" />

      <div className="dine-scanner-container">
        {/* Header */}
        <div className="scanner-brand-header">
          <p className="scanner-eyebrow">Dine-In Ordering</p>
          <h1 className="scanner-brand-title">Magnet Restro</h1>
          <p className="scanner-brand-subtitle">Scan Table QR Code To Menu</p>
        </div>

        {/* View Mode Toggle */}
        <div className="scanner-mode-selector">
          <button
            onClick={() => setMode('scanner')}
            className={`scanner-tab-btn ${mode === 'scanner' ? 'active' : ''}`}
          >
            <Camera size={14} />
            <span>Camera Scan</span>
          </button>
          
          <button
            onClick={() => setMode('manual')}
            className={`scanner-tab-btn ${mode === 'manual' ? 'active' : ''}`}
          >
            <Keyboard size={14} />
            <span>Select Table</span>
          </button>
        </div>

        {/* Dynamic Display Area */}
        <div className="scanner-view-box">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success-overlay"
                className="scanner-success-overlay"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="success-checkmark-wrapper">
                  <svg className="checkmark-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                    <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                    <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                  </svg>
                </div>
                <h3 className="success-title">Table Connected</h3>
                <p className="success-desc">Entering Table {detectedTable} menu...</p>
              </motion.div>
            ) : mode === 'scanner' ? (
              <motion.div
                key="camera-view"
                className="camera-view-wrapper"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="qr-viewport">
                  <div id="dine-qr-reader" style={{ width: '100%', height: '100%' }} />
                  {scannerActive && (
                    <>
                      <div className="qr-corner corner-tl" />
                      <div className="qr-corner corner-tr" />
                      <div className="qr-corner corner-bl" />
                      <div className="qr-corner corner-br" />
                      <div className="qr-laser-line" />
                    </>
                  )}
                </div>
                <p className="scanner-hint flex items-center justify-center gap-1.5 mt-4">
                  <span className="scanner-pulse-dot" /> Scan table QR sticker to begin
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="manual-view"
                className="manual-view-wrapper"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <form onSubmit={handleManualSubmit} className="manual-table-form">
                  <div className="manual-field-group">
                    <label className="manual-field-label">Choose your table</label>
                    {tables.length === 0 ? (
                      <div className="text-zinc-500 text-xs italic py-3 text-center">
                        No active tables found...
                      </div>
                    ) : (
                      <select
                        required
                        value={selectedTable}
                        onChange={e => setSelectedTable(e.target.value)}
                        className="manual-select-input"
                      >
                        <option value="" disabled>Select Table Number</option>
                        {tables.map(t => (
                          <option key={t._id} value={t.tableNumber}>
                            Table {t.tableNumber} ({t.seatingCapacity} Seats)
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!selectedTable}
                    className="manual-submit-btn flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Order</span>
                    <ArrowRight size={14} />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
