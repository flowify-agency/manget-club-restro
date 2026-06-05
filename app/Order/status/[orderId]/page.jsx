'use client';

import { useState, useEffect, use, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { RefreshCw, ArrowLeft, ClipboardList, ChefHat, CheckCircle2, ShoppingBag } from 'lucide-react';
import './status.css';

const STATUS_STEPS = [
  { key: 'pending',   label: 'Order Received',  icon: 'received', desc: 'We got your order' },
  { key: 'preparing', label: 'Preparing',        icon: 'cooking',  desc: 'Kitchen is cooking' },
  { key: 'ready',     label: 'Ready',            icon: 'ready',    desc: 'Your food is ready!' },
  { key: 'completed', label: 'Completed',        icon: 'done',     desc: 'Enjoy your meal!' },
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

  // Poll order status every 5 seconds silently in the background
  useEffect(() => {
    fetchOrder(); // Initial load

    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [orderId]);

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

  if (order.status === 'cancelled') {
    return (
      <div className="status-root cancelled-state" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <header className="status-header">
          <Link href={`/Order/in/${order.tableId}`} className="status-back-btn">
            <ArrowLeft size={20} />
          </Link>
          <div className="status-header-center">
            <h1 className="status-header-title">Order Status</h1>
            <p className="status-header-sub">#{order.orderNumber || order._id.slice(-6).toUpperCase()}</p>
          </div>
          <div></div>
        </header>

        <div className="status-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '3rem 2rem', gap: '2rem' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
            <span style={{ fontSize: '2rem' }}>⚠️</span>
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order Cancelled</h2>
            <p style={{ fontSize: '0.9rem', color: '#a1a1aa', marginTop: '1rem', maxWidth: '320px', lineHeight: '1.6' }}>
              We are extremely sorry for that. We have cancelled your order. Please go and talk to Frontdesk.
            </p>
          </div>
          <Link href={`/Order/in/${order.tableId}`} className="status-home-link" style={{ marginTop: '2rem', background: '#ffffff', color: '#000000', fontWeight: 'bold', padding: '12px 24px', borderRadius: '12px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}>
            Back to Menu
          </Link>
        </div>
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
                  {isPast ? (
                    '✓'
                  ) : (
                    step.icon === 'received' ? <ClipboardList size={14} /> :
                    step.icon === 'cooking' ? <ChefHat size={14} /> :
                    step.icon === 'ready' ? <CheckCircle2 size={14} /> :
                    <ShoppingBag size={14} />
                  )}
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
          <div className="bill-total-row" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#a1a1aa' }}>
              <span>Subtotal (Real Price)</span>
              <span>₹{order.total.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#a1a1aa' }}>
              <span>CGST (2.5%)</span>
              <span>₹{(order.total * 0.025).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#a1a1aa' }}>
              <span>SGST (2.5%)</span>
              <span>₹{(order.total * 0.025).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 'bold', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '0.5rem', color: '#ffffff' }}>
              <span>Total Paid (with Tax)</span>
              <span className="bill-total-amount">₹{(order.total * 1.05).toFixed(2)}</span>
            </div>
          </div>
          {order.paymentMethod && (
            <div className="bill-payment-row" style={{ marginTop: '0.5rem' }}>
              <span>Payment</span>
              <span>{order.paymentMethod === 'pay-counter' ? 'Pay at Counter' : order.paymentMethod === 'pay-table' ? 'Pay at Table' : 'Pay Online'}</span>
            </div>
          )}
          {order.notes && (
            <div className="order-notes flex items-start gap-2">
              <ClipboardList size={14} className="mt-0.5 text-zinc-400 shrink-0" />
              <span>{order.notes}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="status-actions">
          {isCompleted && (
            <Link href={`/Order/status/${orderId}/bill`} className="status-action-btn primary" style={{ background: '#10b981', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              🧾 View Digital E-Bill
            </Link>
          )}
          <Link href={`/Order/in/${order.tableId}`} className="status-action-btn secondary">
            + Order More
          </Link>
          <Link href="/Order/my-orders" className="status-action-btn secondary">
            All My Orders
          </Link>
        </div>

        {!isCompleted && (
          <div className="status-live-notice">
            <RefreshCw size={12} className="live-spin text-emerald-500" />
            <span>Live updates active</span>
          </div>
        )}
      </div>
    </div>
  );
}
