'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, ChefHat, Package } from 'lucide-react';
import './my-orders.css';

const STATUS_CONFIG = {
  pending:   { label: 'Received',  color: '#f59e0b', Icon: Clock },
  preparing: { label: 'Preparing', color: '#3b82f6', Icon: ChefHat },
  ready:     { label: 'Ready!',    color: '#22c55e', Icon: Package },
  completed: { label: 'Done',      color: '#6b7280', Icon: CheckCircle },
};

export default function MyOrdersPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);

  // Restore saved phone on mount
  useEffect(() => {
    const stored = localStorage.getItem('mg_phone');
    if (stored) {
      setPhone(stored);
      fetchOrders(stored);
    }
  }, []);

  const fetchOrders = async (ph) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?phone=${encodeURIComponent(ph)}`);
      const data = await res.json();
      setOrders(data.success ? data.data : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPhoneError('');
    if (phoneInput.length !== 10) {
      setPhoneError('Enter a valid 10-digit number');
      return;
    }
    const full = `+91${phoneInput}`;
    localStorage.setItem('mg_phone', full);
    setPhone(full);
    fetchOrders(full);
  };

  const handleReset = () => {
    localStorage.removeItem('mg_phone');
    setPhone('');
    setPhoneInput('');
    setOrders(null);
  };

  const activeOrders = (orders || []).filter(o => o.status !== 'completed');
  const pastOrders   = (orders || []).filter(o => o.status === 'completed');

  // — Phone entry screen —
  if (!phone) {
    return (
      <div className="my-orders-root">
        <header className="my-orders-header">
          <Link href="/Order" className="my-orders-back"><ArrowLeft size={20} /></Link>
          <h1>My Orders</h1>
          <div style={{ width: 40 }} />
        </header>
        <div className="my-orders-phone-screen">
          <div className="phone-screen-icon">🧾</div>
          <h2 className="phone-screen-title">Track your orders</h2>
          <p className="phone-screen-sub">Enter your phone number to view all your orders</p>
          <div className={`my-phone-input-wrap ${phoneError ? 'error' : ''}`}>
            <span className="my-phone-prefix">+91</span>
            <input
              type="tel"
              value={phoneInput}
              onChange={e => { setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10)); setPhoneError(''); }}
              placeholder="10-digit number"
              className="my-phone-input"
              inputMode="numeric"
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          {phoneError && <p className="my-field-error">{phoneError}</p>}
          <button className="my-search-btn" onClick={handleSearch}>
            View Orders <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="my-orders-root">
      <header className="my-orders-header">
        <Link href="/Order" className="my-orders-back"><ArrowLeft size={20} /></Link>
        <h1>My Orders</h1>
        <button className="my-orders-reset" onClick={handleReset} title="Switch number">
          ↺
        </button>
      </header>

      <div className="my-orders-phone-tag">
        Showing orders for <strong>{phone}</strong>
      </div>

      {loading ? (
        <div className="my-orders-loading">
          <div className="my-orders-spinner" />
          <p>Loading orders...</p>
        </div>
      ) : orders?.length === 0 ? (
        <div className="my-orders-empty">
          <div className="my-orders-empty-icon">📦</div>
          <h3>No orders found</h3>
          <p>We couldn't find any orders for this number</p>
          <button className="my-orders-retry-btn" onClick={handleReset}>Try another number</button>
        </div>
      ) : (
        <div className="my-orders-body">
          {/* Active Orders */}
          {activeOrders.length > 0 && (
            <section className="my-orders-section">
              <div className="my-orders-section-header">
                <span className="live-dot" />
                <h2 className="my-orders-section-title">Active Orders</h2>
              </div>
              <div className="my-orders-list">
                {activeOrders.map(order => {
                  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                  const StatusIcon = cfg.Icon;
                  return (
                    <Link key={order._id} href={`/Order/status/${order._id}`} className="order-card active-card">
                      <div className="order-card-progress-bar" style={{ background: cfg.color }} />
                      <div className="order-card-body">
                        <div className="order-card-top">
                          <div>
                            <p className="order-card-number">#{order.orderNumber || order._id.slice(-6).toUpperCase()}</p>
                            <p className="order-card-table">Table {order.tableId}</p>
                          </div>
                          <div className="order-card-status" style={{ color: cfg.color, background: `${cfg.color}18` }}>
                            <StatusIcon size={13} />
                            <span>{cfg.label}</span>
                          </div>
                        </div>
                        <div className="order-card-items-preview">
                          {order.items.slice(0, 3).map((item, i) => (
                            item.image
                              ? <img key={i} src={item.image} alt={item.name} className="item-thumb" />
                              : <div key={i} className="item-thumb item-thumb-placeholder">{item.name[0]}</div>
                          ))}
                          {order.items.length > 3 && (
                            <div className="item-thumb item-thumb-more">+{order.items.length - 3}</div>
                          )}
                        </div>
                        <div className="order-card-footer">
                          <span className="order-card-time">
                            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div className="order-card-right">
                            <span className="order-card-total">₹{order.total}</span>
                            <ArrowRight size={14} className="order-card-arrow" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Past Orders */}
          {pastOrders.length > 0 && (
            <section className="my-orders-section">
              <h2 className="my-orders-section-title dimmed">Order History</h2>
              <div className="my-orders-list">
                {pastOrders.map(order => (
                  <div key={order._id} className="order-card past-card">
                    <div className="order-card-body">
                      <div className="order-card-top">
                        <div>
                          <p className="order-card-number dimmed">#{order.orderNumber || order._id.slice(-6).toUpperCase()}</p>
                          <p className="order-card-table">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="order-card-status done">
                          <CheckCircle size={13} />
                          <span>Completed</span>
                        </div>
                      </div>
                      <div className="order-card-footer" style={{ marginTop: 8 }}>
                        <span className="order-card-items-count">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                        <span className="order-card-total">₹{order.total}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
