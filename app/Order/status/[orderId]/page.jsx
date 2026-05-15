'use client';

import { useState, useEffect, use, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RefreshCw, ArrowLeft } from 'lucide-react';
import './status.css';

const STATUS_STEPS = [
  { key: 'pending',   label: 'Order Received',  icon: '📋', desc: 'We got your order' },
  { key: 'preparing', label: 'Preparing',        icon: '👨‍🍳', desc: 'Kitchen is cooking' },
  { key: 'ready',     label: 'Ready',            icon: '✅', desc: 'Your food is ready!' },
  { key: 'completed', label: 'Completed',        icon: '🎉', desc: 'Enjoy your meal!' },
];

export default function OrderStatusPage({ params }) {
  const { orderId } = use(params);
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const prevStatus = useRef(null);
  const [justReady, setJustReady] = useState(false);

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      if (!data.success) { setError('Order not found.'); return; }

      // Detect ready transition for celebration
      if (prevStatus.current && prevStatus.current !== 'ready' && data.data.status === 'ready') {
        setJustReady(true);
        if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
        setTimeout(() => setJustReady(false), 3000);
      }
      prevStatus.current = data.data.status;
      setOrder(data.data);
    } catch {
      setError('Failed to load order.');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => { fetchOrder(); }, [orderId]);

  // Poll every 8 seconds if not completed
  useEffect(() => {
    if (order?.status === 'completed') return;
    const interval = setInterval(fetchOrder, 8000);
    return () => clearInterval(interval);
  }, [order?.status, orderId]);

  if (loading) {
    return (
      <div className="status-loader-screen">
        <div className="status-loader-ring" />
        <p className="status-loader-text">Loading order...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="status-loader-screen">
        <p className="status-error">{error || 'Order not found'}</p>
        <Link href="/Order" className="status-home-link">Go Home</Link>
      </div>
    );
  }

  const currentIdx = STATUS_STEPS.findIndex(s => s.key === order.status);
  const currentStep = STATUS_STEPS[currentIdx];
  const isCompleted = order.status === 'completed';
  const progressPct = ((currentIdx + 1) / STATUS_STEPS.length) * 100;

  return (
    <div className="status-root">
      {/* Celebration overlay */}
      {justReady && <div className="ready-overlay"><p className="ready-text">🎉 Your food is ready!</p></div>}

      {/* Header */}
      <header className="status-header">
        <Link href={`/Order/in/${order.tableId}`} className="status-back-btn">
          <ArrowLeft size={20} />
        </Link>
        <div className="status-header-center">
          <h1 className="status-header-title">Order Status</h1>
          <p className="status-header-sub">#{order.orderNumber || order._id.slice(-6).toUpperCase()}</p>
        </div>
        <button className="status-refresh-btn" onClick={fetchOrder} title="Refresh">
          <RefreshCw size={16} />
        </button>
      </header>

      <div className="status-body">
        {/* Hero */}
        <div className="status-hero">
          <div className="status-hero-ring" style={{ '--pct': `${progressPct}%` }}>
            <div className="status-hero-icon">{currentStep.icon}</div>
          </div>
          <h2 className="status-hero-label">{currentStep.label}</h2>
          <p className="status-hero-desc">{currentStep.desc}</p>
          <div className="status-hero-table">Table {order.tableId}</div>
        </div>

        {/* Progress Steps */}
        <div className="status-card">
          {STATUS_STEPS.map((step, idx) => {
            const isPast    = idx < currentIdx;
            const isCurrent = idx === currentIdx;
            const isFuture  = idx > currentIdx;
            const isLast    = idx === STATUS_STEPS.length - 1;

            return (
              <div key={step.key} className="status-step">
                {/* Connector */}
                {!isLast && (
                  <div className="step-connector">
                    <div className={`step-connector-fill ${isPast ? 'filled' : ''}`} />
                  </div>
                )}
                {/* Icon */}
                <div className={`step-dot ${isPast ? 'past' : isCurrent ? 'current' : 'future'}`}>
                  {isPast ? '✓' : step.icon}
                </div>
                {/* Text */}
                <div className="step-content">
                  <p className={`step-label ${isFuture ? 'dim' : ''}`}>{step.label}</p>
                  {isCurrent && !isCompleted && (
                    <div className="step-progress-indicator">
                      <span className="step-live-dot" />
                      <span className="step-live-text">In progress</span>
                    </div>
                  )}
                  {isPast && <p className="step-done-text">✓ Done</p>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bill Summary */}
        <div className="status-card">
          <h3 className="status-card-title">Bill Summary</h3>
          <div className="bill-items">
            {order.items.map((item, i) => (
              <div key={i} className="bill-row">
                <div className="bill-item-info">
                  {item.image && <img src={item.image} alt={item.name} className="bill-item-img" />}
                  <div>
                    <p className="bill-item-name">{item.name}</p>
                    <p className="bill-item-qty">× {item.quantity}</p>
                  </div>
                </div>
                <span className="bill-item-price">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="bill-divider" />
          <div className="bill-total-row">
            <span>Total</span>
            <span className="bill-total-amount">₹{order.total}</span>
          </div>
          {order.paymentMethod && (
            <div className="bill-payment-row">
              <span>Payment</span>
              <span>{order.paymentMethod === 'pay-counter' ? 'Pay at Counter' : 'Pay at Table'}</span>
            </div>
          )}
          {order.notes && (
            <div className="order-notes">
              <span>📝 {order.notes}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="status-actions">
          <Link href={`/Order/in/${order.tableId}`} className="status-action-btn primary">
            + Order More
          </Link>
          <Link href="/Order/my-orders" className="status-action-btn secondary">
            All My Orders
          </Link>
        </div>

        {!isCompleted && (
          <div className="status-live-notice">
            <RefreshCw size={12} className="live-spin" />
            <span>Auto-refreshing every 8s</span>
          </div>
        )}
      </div>
    </div>
  );
}
