'use client';

import { useState, useEffect } from 'react';
import { 
  Search, 
  Users, 
  CheckCircle2, 
  DollarSign, 
  Ticket, 
  Calendar, 
  ArrowUpRight, 
  Ban, 
  Clock,
  Activity
} from 'lucide-react';
import './TicketsAdmin.css';

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventId, setEventId] = useState('all');
  const [status, setStatus] = useState('all');
  const [actioningId, setActioningId] = useState(null);

  const fetchTickets = async () => {
    try {
      const queryParams = new URLSearchParams({
        search,
        eventId,
        status
      });
      const res = await fetch(`/api/admin/tickets?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success) {
        setTickets(data.tickets || []);
        setEvents(data.events || []);
      }
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchTickets();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search, eventId, status]);

  // Perform check-in action using verified endpoint
  const handleCheckIn = async (ticket) => {
    if (actioningId) return;
    setActioningId(ticket._id);

    try {
      const res = await fetch('/api/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: ticket.ticketId,
          action: 'checkin'
        })
      });
      const data = await res.json();
      if (data.success) {
        // Optimistically update ticket status in UI
        setTickets(prev => prev.map(t => 
          t._id === ticket._id 
            ? { ...t, status: 'used', checkedInAt: new Date(), checkedInBy: 'staff' } 
            : t
        ));
      } else {
        alert(data.error || 'Failed to complete check-in');
      }
    } catch (err) {
      console.error('Check-in error:', err);
      alert('An error occurred during check-in');
    } finally {
      setActioningId(null);
    }
  };

  // Perform cancel action
  const handleCancel = async (ticket) => {
    if (actioningId) return;
    if (!confirm(`Are you sure you want to cancel ticket #${ticket.ticketId?.toUpperCase()} for ${ticket.customerName}? This will decrement the booked count & release capacities.`)) {
      return;
    }
    setActioningId(ticket._id);

    try {
      const res = await fetch('/api/admin/tickets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: ticket._id,
          status: 'cancelled'
        })
      });
      const data = await res.json();
      if (data.success) {
        setTickets(prev => prev.map(t => 
          t._id === ticket._id 
            ? { ...t, status: 'cancelled' } 
            : t
        ));
      } else {
        alert(data.error || 'Failed to cancel ticket');
      }
    } catch (err) {
      console.error('Cancel ticket error:', err);
      alert('An error occurred during cancellation');
    } finally {
      setActioningId(null);
    }
  };

  // Dynamic calculations for stat cards
  const stats = (() => {
    let totalHeadcount = 0;
    let uniqueBookings = 0;
    let todayCheckedIn = 0;
    let totalRevenue = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    tickets.forEach(t => {
      // Exclude cancelled/expired tickets from active statistics
      if (t.status === 'active' || t.status === 'used') {
        totalHeadcount += t.numberOfPeople || 0;
        uniqueBookings += 1;
        totalRevenue += t.totalAmount || 0;
      }

      // Today checked in calculations
      if (t.status === 'used' && t.checkedInAt) {
        const checkinDate = new Date(t.checkedInAt);
        checkinDate.setHours(0, 0, 0, 0);
        if (checkinDate.getTime() === today.getTime()) {
          todayCheckedIn += t.numberOfPeople || 0;
        }
      }
    });

    return {
      totalHeadcount,
      uniqueBookings,
      todayCheckedIn,
      totalRevenue
    };
  })();

  const getStatusLabel = (tStatus) => {
    switch(tStatus) {
      case 'active': return 'Confirmed';
      case 'used': return 'Checked In';
      case 'cancelled': return 'Cancelled';
      case 'expired': return 'Expired';
      default: return tStatus;
    }
  };

  return (
    <div className="tickets-admin-container">
      {/* Tactical HUD Header */}
      <div className="tickets-admin-header">
        <div>
          <p className="tickets-admin-subtitle">Event Sales Ledger [HQ]</p>
          <h1 className="tickets-admin-title londrina-shadow-regular uppercase tracking-wider">
            Ticket Bookings
          </h1>
        </div>
      </div>

      {/* Stats Section */}
      <div className="tickets-stats-grid">
        <div className="tickets-stat-card">
          <div className="tickets-stat-header">
            <div className="tickets-stat-icon-wrapper">
              <Users size={16} />
            </div>
            <span className="tickets-stat-label">Total Headcount</span>
          </div>
          <span className="tickets-stat-value">{stats.totalHeadcount}</span>
          <span className="tickets-stat-desc">Total F&B Guests Expected</span>
        </div>

        <div className="tickets-stat-card">
          <div className="tickets-stat-header">
            <div className="tickets-stat-icon-wrapper">
              <Ticket size={16} />
            </div>
            <span className="tickets-stat-label">Unique Passes</span>
          </div>
          <span className="tickets-stat-value">{stats.uniqueBookings}</span>
          <span className="tickets-stat-desc">Confirmed transactions</span>
        </div>

        <div className="tickets-stat-card">
          <div className="tickets-stat-header">
            <div className="tickets-stat-icon-wrapper">
              <CheckCircle2 size={16} />
            </div>
            <span className="tickets-stat-label">Checked In Today</span>
          </div>
          <span className="tickets-stat-value text-emerald-500">{stats.todayCheckedIn}</span>
          <span className="tickets-stat-desc">Guests admitted today</span>
        </div>

        <div className="tickets-stat-card">
          <div className="tickets-stat-header">
            <div className="tickets-stat-icon-wrapper">
              <DollarSign size={16} />
            </div>
            <span className="tickets-stat-label">Total Revenue</span>
          </div>
          <span className="tickets-stat-value">₹{stats.totalRevenue.toLocaleString('en-IN')}</span>
          <span className="tickets-stat-desc">Excludes cancelled transactions</span>
        </div>
      </div>

      {/* Control Panel Section */}
      <div className="tickets-control-panel">
        <div className="tickets-filters-row">
          <div className="tickets-filter-controls">
            <div className="tickets-search-wrapper">
              <Search className="tickets-search-icon" size={16} />
              <input
                type="text"
                placeholder="Search Guest Name, Phone or ID..."
                className="tickets-search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="tickets-select-wrapper">
              <select 
                className="tickets-select" 
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
              >
                <option value="all">All Events</option>
                {events.map(evt => (
                  <option key={evt._id} value={evt._id}>
                    {evt.name} ({evt.isRecurring ? 'Series' : new Date(evt.date).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="tickets-status-filters">
            {[
              { id: 'all', label: 'All Statuses' },
              { id: 'active', label: 'Confirmed' },
              { id: 'used', label: 'Checked In' },
              { id: 'cancelled', label: 'Cancelled' }
            ].map(pill => (
              <button
                key={pill.id}
                onClick={() => setStatus(pill.id)}
                className={`tickets-filter-pill ${status === pill.id ? 'active' : ''}`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Table List */}
      {loading ? (
        <div className="tickets-empty-state">
          <div className="w-8 h-8 border-2 border-t-transparent border-red-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p>Decrypting sales ledger...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="tickets-empty-state">
          <div style={{ fontSize: '3rem', opacity: 0.3, marginBottom: '1rem' }}>🎫</div>
          <h3 className="text-zinc-900 font-bold uppercase tracking-wider">No tickets found</h3>
          <p className="tickets-empty-text text-zinc-500">No ticket purchases match the active queries.</p>
        </div>
      ) : (
        <div className="tickets-table-wrapper">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Guest Profile</th>
                <th>Event / Experience</th>
                <th>Headcount Breakup</th>
                <th>Amount Paid</th>
                <th>Status</th>
                <th>Operation Controls</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => {
                const isProcessing = actioningId === ticket._id;
                const dateStr = ticket.bookingDate || (ticket.eventId?.date ? new Date(ticket.eventId.date).toISOString().split('T')[0] : '');
                
                return (
                  <tr key={ticket._id}>
                    <td>
                      <span className="tickets-id-tag">
                        #{ticket.ticketId?.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="tickets-customer-info">
                        <span className="tickets-customer-name">{ticket.customerName}</span>
                        <span className="tickets-customer-contact">
                          <span>📞 {ticket.customerPhone || 'N/A'}</span>
                          {ticket.customerEmail && <span>✉️ {ticket.customerEmail}</span>}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span style={{ fontWeight: '600', color: 'var(--admin-text-primary)', display: 'block' }}>
                          {ticket.eventId?.name || 'Deleted Event'}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--admin-text-muted)' }}>
                          📅 {dateStr} · {ticket.eventId?.time || 'F&B Timing'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="tickets-people-detail">
                        <span className="tickets-people-total">{ticket.numberOfPeople} Guest(s)</span>
                        <span className="tickets-people-breakdown">
                          🤵 {ticket.maleCount} Stag(s) · 👩 {ticket.femaleCount} Girl(s)
                        </span>
                      </div>
                    </td>
                    <td style={{ fontWeight: '700', color: 'var(--admin-text-primary)' }}>
                      ₹{ticket.totalAmount?.toLocaleString('en-IN') || 0}
                    </td>
                    <td>
                      <span className={`tickets-status-badge ${ticket.status}`}>
                        {getStatusLabel(ticket.status)}
                      </span>
                    </td>
                    <td>
                      <div className="tickets-actions">
                        {/* Check-in control (for confirmed status) */}
                        {ticket.status === 'active' && (
                          <button
                            onClick={() => handleCheckIn(ticket)}
                            className="tickets-btn tickets-btn-checkin"
                            disabled={isProcessing}
                          >
                            ✓ Check-In
                          </button>
                        )}

                        {/* Cancellation control (for active/used ticket to restore capacity) */}
                        {ticket.status !== 'cancelled' && (
                          <button
                            onClick={() => handleCancel(ticket)}
                            className="tickets-btn tickets-btn-cancel"
                            disabled={isProcessing}
                          >
                            <Ban size={10} /> Cancel
                          </button>
                        )}

                        {/* View Visual E-Ticket */}
                        <a
                          href={`/Tickets/${ticket.ticketId || ticket._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tickets-btn tickets-btn-view"
                        >
                          View <ArrowUpRight size={10} />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
