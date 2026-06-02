'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  RefreshCw, 
  Send, 
  ShieldAlert, 
  ShieldCheck, 
  Smartphone, 
  Trash2, 
  Wifi, 
  WifiOff, 
  Loader2, 
  UserCheck, 
  Activity,
  ArrowRightLeft
} from 'lucide-react';

export default function WhatsAppAdminPage() {
  const [clientId, setClientId] = useState('9631169114');
  const [status, setStatus] = useState({
    state: 'DISCONNECTED', // INITIALIZING, QR_REQUIRED, AUTHENTICATED, READY, FAILED, DISCONNECTED
    authenticated: false,
    clientInfo: null,
    qrCodeAvailable: false,
    qrBase64: null,
    queuedCount: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // 'register', 'disconnect', 'test'
  
  // Message Composer
  const [testNumber, setTestNumber] = useState('');
  const [testMessage, setTestMessage] = useState('Hello from Magnet Club & Restro E-Bill Portal! 🚀');
  const [composerFeedback, setComposerFeedback] = useState({ type: '', text: '' });
  
  // Live Activity Logs
  const [messageLogs, setMessageLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('console'); // 'console' or 'logs'
  const pollingRef = useRef(null);

  // Poll for connection state and QR codes
  const checkStatus = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/whatsapp/status?clientId=${clientId}`);
      const data = await res.json();
      if (data.success) {
        setStatus({
          state: data.state,
          authenticated: data.authenticated,
          clientInfo: data.clientInfo,
          qrCodeAvailable: data.qrCodeAvailable,
          qrBase64: data.qrBase64,
          queuedCount: data.queuedCount || 0
        });
      } else {
        // Session might not be initialized/exist on server yet
        setStatus({
          state: 'DISCONNECTED',
          authenticated: false,
          clientInfo: null,
          qrCodeAvailable: false,
          qrBase64: null,
          queuedCount: 0
        });
      }
    } catch (err) {
      console.error('Error fetching WhatsApp status:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Poll message logs from the gateway
  const fetchMessageLogs = async () => {
    try {
      const res = await fetch('/api/whatsapp/messages');
      const data = await res.json();
      if (data.success && data.logs) {
        // Filter logs belonging to our active clientId to keep dashboard scoped
        const filtered = data.logs.filter(log => log.clientId === clientId);
        setMessageLogs(filtered);
      }
    } catch (err) {
      console.error('Error fetching WhatsApp message logs:', err);
    }
  };

  // Initialize status check and start dynamic polling
  useEffect(() => {
    checkStatus();
    fetchMessageLogs();

    // Establish polling interval (every 3.5 seconds)
    pollingRef.current = setInterval(() => {
      checkStatus(true);
      fetchMessageLogs();
    }, 3500);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [clientId]);

  // Action: Register/Provision session
  const handleRegister = async () => {
    setActionLoading('register');
    try {
      const res = await fetch('/api/whatsapp/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId })
      });
      const data = await res.json();
      if (data.success) {
        // Stagger check
        setTimeout(() => checkStatus(true), 1500);
      } else {
        alert(data.error || 'Failed to initialize session.');
      }
    } catch (err) {
      alert('Network error provisioning WhatsApp session.');
    } finally {
      setActionLoading(null);
    }
  };

  // Action: Disconnect and Purge session
  const handleDisconnect = async () => {
    if (!confirm(`Are you sure you want to completely PURGE and DISCONNECT session ${clientId}? All local session caches will be deleted.`)) {
      return;
    }
    setActionLoading('disconnect');
    try {
      const res = await fetch('/api/whatsapp/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId })
      });
      const data = await res.json();
      if (data.success) {
        setStatus({
          state: 'DISCONNECTED',
          authenticated: false,
          clientInfo: null,
          qrCodeAvailable: false,
          qrBase64: null,
          queuedCount: 0
        });
      } else {
        alert(data.error || 'Failed to disconnect session.');
      }
    } catch (err) {
      alert('Network error disconnecting WhatsApp session.');
    } finally {
      setActionLoading(null);
    }
  };

  // Action: Send test manual message
  const handleSendTestMessage = async (e) => {
    e.preventDefault();
    if (!testNumber) {
      setComposerFeedback({ type: 'error', text: 'Target phone number is required.' });
      return;
    }
    
    setActionLoading('test');
    setComposerFeedback({ type: '', text: '' });

    try {
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: testNumber,
          message: testMessage,
          clientId: clientId
        })
      });
      const data = await res.json();
      if (data.success) {
        if (data.status === 'HOLD') {
          setComposerFeedback({
            type: 'warning',
            text: 'Message successfully placed in holding queue! Scan the QR code below to connect and deliver it automatically.'
          });
        } else {
          setComposerFeedback({
            type: 'success',
            text: 'Notification sent successfully! Check WhatsApp status log.'
          });
          setTestNumber('');
        }
        fetchMessageLogs();
      } else {
        setComposerFeedback({ type: 'error', text: data.error || 'Failed to deliver message.' });
      }
    } catch (err) {
      setComposerFeedback({ type: 'error', text: 'Network connection failure trying to trigger send.' });
    } finally {
      setActionLoading(null);
    }
  };

  // Get status color tokens matching zinc semantic layout
  const getStatusColorClass = (state) => {
    switch (state) {
      case 'READY': return 'status-ready';
      case 'INITIALIZING':
      case 'AUTHENTICATED': return 'status-syncing';
      case 'QR_REQUIRED': return 'status-qr';
      case 'FAILED':
      case 'DISCONNECTED':
      default: return 'status-offline';
    }
  };

  return (
    <div className="admin-whatsapp-dashboard">
      <h1 className="admin-page-title text-gold-gradient flex items-center gap-3">
        <MessageSquare className="w-7 h-7 text-red-500" />
        WhatsApp Automation Control
      </h1>

      {/* Tabs Menu */}
      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === 'console' ? 'active' : ''}`}
          onClick={() => setActiveTab('console')}
        >
          Gateway Console
        </button>
        <button 
          className={`admin-tab ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          Transmission Logs ({messageLogs.length})
        </button>
      </div>

      {activeTab === 'console' ? (
        <div className="whatsapp-grid">
          {/* Left Column: Connection Center */}
          <div className="whatsapp-card glass-panel flex flex-col gap-6">
            <div className="card-header flex justify-between items-center border-b pb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Session Registry</h2>
                <p className="text-xs text-gray-500">Configure target automation session</p>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={clientId} 
                  onChange={(e) => setClientId(e.target.value.replace(/\D/g, ''))}
                  placeholder="Client Phone Number"
                  maxLength={10}
                  className="client-id-input"
                  title="Provide the 10-digit gateway phone number"
                />
                <button 
                  onClick={() => checkStatus()}
                  disabled={loading}
                  className="p-2 border rounded-lg hover:bg-gray-100 transition duration-200"
                >
                  <RefreshCw className={`w-4 h-4 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Connection Status View */}
            <div className={`status-display-panel ${getStatusColorClass(status.state)}`}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold tracking-wider text-xs">
                  {status.state === 'READY' ? (
                    <>
                      <Wifi className="w-5 h-5 text-green-600" />
                      CONNECTION ACTIVE
                    </>
                  ) : status.state === 'QR_REQUIRED' ? (
                    <>
                      <Smartphone className="w-5 h-5 text-amber-500" />
                      DEVICE PAIRING REQUIRED
                    </>
                  ) : ['INITIALIZING', 'AUTHENTICATED'].includes(status.state) ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                      ESTABLISHING HANDSHAKE
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-5 h-5 text-red-500" />
                      GATEWAY OFFLINE
                    </>
                  )}
                </span>
                <span className="state-badge">{status.state.replace('_', ' ')}</span>
              </div>

              {status.state === 'READY' && status.clientInfo && (
                <div className="mt-4 pt-3 border-t border-dashed flex flex-col gap-1 text-xs text-gray-800">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Connected Push Name:</span>
                    <span className="font-semibold">{status.clientInfo.pushname || 'Owner'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">WhatsApp Number:</span>
                    <span className="font-semibold font-mono">+{status.clientInfo.number}</span>
                  </div>
                  {status.queuedCount > 0 && (
                    <div className="flex justify-between mt-1 text-amber-600 font-semibold">
                      <span>Held Messages Transmitting:</span>
                      <span>{status.queuedCount} items</span>
                    </div>
                  )}
                </div>
              )}

              {status.state !== 'READY' && status.queuedCount > 0 && (
                <div className="mt-4 pt-3 border-t border-dashed text-xs text-amber-700">
                  ⚠️ <strong>{status.queuedCount} messages queued in-memory</strong>. They are held safely and will be delivered automatically once you link this device.
                </div>
              )}
            </div>

            {/* QR Scanner Frame */}
            {status.state === 'QR_REQUIRED' && status.qrBase64 ? (
              <div className="qr-pairing-box flex flex-col items-center p-6 border rounded-2xl bg-white shadow-sm">
                <img 
                  src={status.qrBase64} 
                  alt="WhatsApp Gateway Pairing QR Code" 
                  className="w-52 h-52 object-contain"
                />
                <div className="text-center mt-4">
                  <p className="text-sm font-semibold text-gray-900">Pair this browser device</p>
                  <p className="text-xs text-gray-500 mt-1 max-w-[280px]">
                    Open WhatsApp on your phone &rarr; Tap Menu or Settings &rarr; Linked Devices &rarr; Scan QR Code.
                  </p>
                </div>
              </div>
            ) : status.state === 'INITIALIZING' ? (
              <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-2xl bg-gray-50 min-h-[250px]">
                <Loader2 className="w-10 h-10 animate-spin text-red-500 mb-3" />
                <p className="text-sm font-semibold text-gray-900">Syncing Web Engine</p>
                <p className="text-xs text-gray-500 mt-1 text-center max-w-[260px]">
                  Spinning up headless Chrome container and loading credentials. Please wait...
                </p>
              </div>
            ) : status.state === 'READY' ? (
              <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-2xl bg-green-50/50 min-h-[250px]">
                <ShieldCheck className="w-12 h-12 text-green-500 mb-3" />
                <p className="text-sm font-semibold text-green-900">System Ready</p>
                <p className="text-xs text-green-600 mt-1 text-center max-w-[260px]">
                  All order notifications, reservations, and e-ticket bills are broadcasting automatically!
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 border border-dashed rounded-2xl bg-gray-50 min-h-[250px]">
                <ShieldAlert className="w-10 h-10 text-gray-400 mb-3" />
                <p className="text-sm font-semibold text-gray-900">Session Dormant</p>
                <p className="text-xs text-gray-500 mt-1 text-center max-w-[260px]">
                  No active server engine running for this number. Click "Provision Session" below to launch.
                </p>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 border-t pt-4 mt-auto">
              {['DISCONNECTED', 'FAILED'].includes(status.state) ? (
                <button 
                  onClick={handleRegister}
                  disabled={actionLoading !== null}
                  className="flex-1 py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition duration-200 flex items-center justify-center gap-2"
                >
                  {actionLoading === 'register' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wifi className="w-4 h-4" />
                  )}
                  Provision Session
                </button>
              ) : (
                <button 
                  onClick={handleDisconnect}
                  disabled={actionLoading !== null}
                  className="flex-1 py-3 px-4 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-bold uppercase tracking-wider transition duration-200 flex items-center justify-center gap-2"
                >
                  {actionLoading === 'disconnect' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Purge Connection
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Diagnostic manual composer */}
          <div className="whatsapp-card glass-panel flex flex-col gap-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Manual Broadcast Test</h2>
              <p className="text-xs text-gray-500">Simulate and verify message dispatches</p>
            </div>

            <form onSubmit={handleSendTestMessage} className="admin-form grow flex flex-col gap-4">
              <div className="input-group">
                <label>Recipient WhatsApp Number</label>
                <input 
                  type="text" 
                  value={testNumber}
                  onChange={(e) => setTestNumber(e.target.value.replace(/[^\d+]/g, ''))}
                  placeholder="e.g. +919693733147"
                  required
                  className="form-input font-mono"
                />
                <span className="text-[10px] text-gray-400">Include country code without special characters (e.g. +91 for India).</span>
              </div>

              <div className="input-group grow">
                <label>Message Templates Body</label>
                <textarea 
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  placeholder="Hello, this is a test from your [Brand Name] gateway."
                  required
                  rows={6}
                  className="form-textarea grow p-3 bg-white border border-gray-200 rounded-lg text-sm outline-none resize-none focus:border-red-500"
                />
              </div>

              {composerFeedback.text && (
                <div className={`feedback-alert p-3 rounded-lg text-xs leading-relaxed ${
                  composerFeedback.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
                  composerFeedback.type === 'warning' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                  'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {composerFeedback.text}
                </div>
              )}

              <button 
                type="submit" 
                disabled={actionLoading !== null}
                className="w-100 py-3 px-4 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition duration-200 flex items-center justify-center gap-2 mt-auto"
              >
                {actionLoading === 'test' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Trigger Broadcast
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Message Logs Tab */
        <div className="whatsapp-logs-panel glass-panel">
          <div className="flex justify-between items-center border-b pb-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Transmission History logs</h2>
              <p className="text-xs text-gray-500">Live feed for client session {clientId}</p>
            </div>
            <button 
              onClick={() => fetchMessageLogs()}
              className="text-xs font-bold text-zinc-700 flex items-center gap-1 border py-1.5 px-3 rounded-lg hover:bg-gray-50 transition"
            >
              <RefreshCw className="w-3 h-3" />
              Refresh Feed
            </button>
          </div>

          {messageLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 border border-dashed rounded-2xl bg-gray-50 text-center">
              <ArrowRightLeft className="w-10 h-10 text-gray-400 mb-3" />
              <p className="text-sm font-semibold text-gray-800">No message transactions</p>
              <p className="text-xs text-gray-500 mt-1 max-w-[280px]">
                Both automated checkout bills and manual tests sent or received through this session will show up here.
              </p>
            </div>
          ) : (
            <div className="logs-list-scrollable">
              {messageLogs.map((log) => (
                <div key={log.id} className="log-record border-b py-4 last:border-0 hover:bg-zinc-50/50 px-2 rounded transition">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`direction-badge ${log.type}`}>
                        {log.type}
                      </span>
                      <span className="font-mono text-gray-500 font-bold">Msg: +{log.from} &rarr; +{log.to}</span>
                    </div>
                    <span className="text-gray-400 font-medium">{log.timestamp}</span>
                  </div>
                  <div className="log-body-content mt-2 bg-gray-50 p-3 rounded-lg border border-gray-100 text-sm text-gray-800 whitespace-pre-wrap font-mono">
                    {log.body}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Global CSS Inject to customize the styling beautifully inside page */}
      <style jsx global>{`
        .admin-whatsapp-dashboard {
          max-width: 1200px;
          margin: 0 auto;
        }

        .whatsapp-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-top: 1rem;
        }

        @media (max-width: 900px) {
          .whatsapp-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        .whatsapp-card {
          min-height: 520px;
        }

        .glass-panel {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(228, 228, 231, 0.8);
          border-radius: 24px;
          padding: 2.25rem;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.04);
        }

        .client-id-input {
          background: #fff;
          border: 1px solid #e4e4e7;
          border-radius: 8px;
          padding: 6px 12px;
          font-size: 0.8rem;
          font-weight: 600;
          color: #18181b;
          width: 140px;
          outline: none;
          text-align: center;
          font-family: monospace;
        }

        .client-id-input:focus {
          border-color: #ef4444;
        }

        .status-display-panel {
          border-radius: 16px;
          padding: 1.25rem;
          transition: all 0.3s ease;
        }

        .status-ready {
          background-color: rgba(16, 185, 129, 0.07);
          border: 1px solid rgba(16, 185, 129, 0.2);
          color: #065f46;
        }
        .status-ready .state-badge {
          background-color: #10b981;
          color: #fff;
        }

        .status-syncing {
          background-color: rgba(59, 130, 246, 0.07);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: #1e3a8a;
        }
        .status-syncing .state-badge {
          background-color: #3b82f6;
          color: #fff;
        }

        .status-qr {
          background-color: rgba(245, 158, 11, 0.07);
          border: 1px solid rgba(245, 158, 11, 0.2);
          color: #78350f;
        }
        .status-qr .state-badge {
          background-color: #f59e0b;
          color: #fff;
        }

        .status-offline {
          background-color: rgba(239, 68, 68, 0.05);
          border: 1px solid rgba(239, 68, 68, 0.15);
          color: #7f1d1d;
        }
        .status-offline .state-badge {
          background-color: #ef4444;
          color: #fff;
        }

        .state-badge {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          padding: 0.25rem 0.6rem;
          border-radius: 6px;
        }

        .form-input {
          background: #fff;
          border: 1px solid #e4e4e7;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 0.9rem;
          outline: none;
          width: 100%;
        }

        .form-input:focus {
          border-color: #ef4444;
          box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.08);
        }

        .direction-badge {
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
        }

        .direction-badge.incoming {
          background-color: rgba(59, 130, 246, 0.1);
          color: #2563eb;
        }

        .direction-badge.outgoing {
          background-color: rgba(16, 185, 129, 0.1);
          color: #059669;
        }

        .logs-list-scrollable {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          max-height: 520px;
          overflow-y: auto;
          padding-right: 0.5rem;
        }
      `}</style>
    </div>
  );
}
