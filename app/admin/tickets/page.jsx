'use client';

import { useState, useEffect } from 'react';
import { 
  Search, 
  Users, 
  CheckCircle2, 
  DollarSign, 
  Ticket, 
  ArrowUpRight, 
  Ban, 
  Phone,
  Mail,
  Filter,
  Link2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [eventId, setEventId] = useState('all');
  const [status, setStatus] = useState('all');
  const [actioningId, setActioningId] = useState(null);
  const [expandedTicketId, setExpandedTicketId] = useState(null);

  const handleCopyBookingLink = (eventObj) => {
    const id = eventObj?._id || eventObj;
    if (!id) return;
    const url = `${window.location.origin}/Tickets?book=${id}`;
    
    // Fallback function using textarea
    const fallbackCopy = (text) => {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) {
          alert("Booking link copied to clipboard!\n" + text);
        } else {
          alert("Please copy this link manually: " + text);
        }
      } catch (err) {
        alert("Please copy this link manually: " + text);
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url)
        .then(() => {
          alert("Booking link copied to clipboard!\n" + url);
        })
        .catch(() => {
          fallbackCopy(url);
        });
    } else {
      fallbackCopy(url);
    }
  };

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

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchTickets();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search, eventId, status]);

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

  const toggleExpand = (id) => {
    setExpandedTicketId(prev => prev === id ? null : id);
  };

  const stats = (() => {
    let totalHeadcount = 0;
    let uniqueBookings = 0;
    let todayCheckedIn = 0;
    let totalRevenue = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    tickets.forEach(t => {
      if (t.status === 'active' || t.status === 'used') {
        totalHeadcount += t.numberOfPeople || 0;
        uniqueBookings += 1;
        totalRevenue += t.totalAmount || 0;
      }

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

  const getStatusBadgeClass = (tStatus) => {
    switch(tStatus) {
      case 'active': return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'used': return 'bg-blue-50 text-blue-700 border-blue-200/60';
      case 'cancelled': return 'bg-rose-50 text-rose-700 border-rose-200/60';
      case 'expired': return 'bg-zinc-100 text-zinc-600 border-zinc-200';
      default: return 'bg-zinc-50 text-zinc-600 border-zinc-200';
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 md:py-10 text-zinc-800">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 md:mb-10">
        <div>
          <span className="text-[10px] text-red-500 font-bold uppercase tracking-[0.2em]">Event Sales Ledger [HQ]</span>
          <h1 className="text-3xl md:text-4xl font-extrabold uppercase tracking-wider font-heading mt-1 text-zinc-900">
            Ticket Bookings
          </h1>
        </div>
      </div>

      {/* Stats Cards Grid - 2x2 on Mobile, 4 Cols on Desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-10">
        {/* Card 1 */}
        <div className="bg-white border border-zinc-200/85 rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm hover:border-red-500 transition-all duration-300">
          <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
            <div className="p-1.5 bg-zinc-50 border border-zinc-100 rounded-lg text-zinc-500">
              <Users size={14} className="md:w-[18px] md:h-[18px]" />
            </div>
            <span className="text-[8px] md:text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Expected</span>
          </div>
          <div className="text-xl md:text-3xl font-extrabold tracking-tight text-zinc-900 leading-none mb-1">
            {stats.totalHeadcount}
          </div>
          <span className="text-[8px] md:text-[10px] text-zinc-400 block">Expected Guests</span>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-zinc-200/85 rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm hover:border-red-500 transition-all duration-300">
          <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
            <div className="p-1.5 bg-zinc-50 border border-zinc-100 rounded-lg text-zinc-500">
              <Ticket size={14} className="md:w-[18px] md:h-[18px]" />
            </div>
            <span className="text-[8px] md:text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Passes</span>
          </div>
          <div className="text-xl md:text-3xl font-extrabold tracking-tight text-zinc-900 leading-none mb-1">
            {stats.uniqueBookings}
          </div>
          <span className="text-[8px] md:text-[10px] text-zinc-400 block">Confirmed Passes</span>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-zinc-200/85 rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm hover:border-red-500 transition-all duration-300">
          <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
            <div className="p-1.5 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-600">
              <CheckCircle2 size={14} className="md:w-[18px] md:h-[18px]" />
            </div>
            <span className="text-[8px] md:text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Checked In</span>
          </div>
          <div className="text-xl md:text-3xl font-extrabold tracking-tight text-emerald-600 leading-none mb-1">
            {stats.todayCheckedIn}
          </div>
          <span className="text-[8px] md:text-[10px] text-zinc-400 block">Admitted Today</span>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-zinc-200/85 rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm hover:border-red-500 transition-all duration-300">
          <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
            <div className="p-1.5 bg-zinc-50 border border-zinc-100 rounded-lg text-zinc-500">
              <DollarSign size={14} className="md:w-[18px] md:h-[18px]" />
            </div>
            <span className="text-[8px] md:text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Revenue</span>
          </div>
          <div className="text-xl md:text-3xl font-extrabold tracking-tight text-zinc-900 leading-none mb-1">
            ₹{stats.totalRevenue.toLocaleString('en-IN')}
          </div>
          <span className="text-[8px] md:text-[10px] text-zinc-400 block">Excl. Cancelled</span>
        </div>
      </div>

      {/* Control Panel Section */}
      <div className="bg-white border border-zinc-200/80 rounded-xl md:rounded-2xl p-4 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Filters Control Group */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
              <input
                type="text"
                placeholder="Search Guest Name, Phone or ID..."
                className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-800 text-xs placeholder-zinc-400 focus:outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-100 transition-all duration-200"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Event Dropdown */}
            <div className="relative sm:w-60">
              <select 
                className="w-full pl-3 pr-8 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-800 text-xs focus:outline-none focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-100 transition-all duration-200 appearance-none cursor-pointer" 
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
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                <Filter size={12} />
              </div>
            </div>
          </div>

          {/* Status Selectors - Swipe-scrollable on mobile */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'all', label: 'All Statuses' },
              { id: 'active', label: 'Confirmed' },
              { id: 'used', label: 'Checked In' },
              { id: 'cancelled', label: 'Cancelled' }
            ].map(pill => (
              <button
                key={pill.id}
                onClick={() => setStatus(pill.id)}
                className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  status === pill.id 
                    ? 'bg-red-50 border border-red-500/30 text-red-600 shadow-sm' 
                    : 'bg-zinc-50 border border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="text-center py-20 bg-white border border-zinc-200 rounded-2xl">
          <div className="w-8 h-8 border-2 border-t-transparent border-red-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-zinc-500 text-xs tracking-wide uppercase">Decrypting sales ledger...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-20 bg-white border border-zinc-200 rounded-2xl">
          <div className="text-4xl mb-4">🎫</div>
          <h3 className="text-zinc-950 font-bold uppercase tracking-wider text-xs mb-1">No tickets found</h3>
          <p className="text-zinc-400 text-[10px]">No ticket purchases match the active queries.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table View (Hidden on Mobile) */}
          <div className="hidden md:block bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-zinc-50/50 border-b border-zinc-200">
                  <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Ticket ID</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Guest Profile</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Event / Experience</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Headcount</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Paid</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {tickets.map(ticket => {
                  const isProcessing = actioningId === ticket._id;
                  const dateStr = ticket.bookingDate || (ticket.eventId?.date ? new Date(ticket.eventId.date).toISOString().split('T')[0] : '');

                  return (
                    <tr key={ticket._id} className="hover:bg-zinc-50/30 transition-colors duration-150">
                      {/* ID */}
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-red-600 bg-red-50 border border-red-200/60 px-2 py-1 rounded text-xs">
                          #{ticket.ticketId?.toUpperCase()}
                        </span>
                      </td>

                      {/* Guest Profile */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-zinc-950 text-sm">{ticket.customerName || 'N/A'}</span>
                          <span className="text-zinc-500 text-xs flex flex-col gap-0.5 mt-0.5">
                            {ticket.customerPhone && <span className="flex items-center gap-1"><Phone size={10} className="opacity-70" /> {ticket.customerPhone}</span>}
                            {ticket.customerEmail && <span className="flex items-center gap-1"><Mail size={10} className="opacity-70" /> {ticket.customerEmail}</span>}
                          </span>
                        </div>
                      </td>

                      {/* Event details */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-zinc-900 text-sm">
                            {ticket.eventId?.name || 'Deleted Event'}
                          </span>
                          <span className="text-zinc-400 text-xs mt-0.5">
                            📅 {dateStr} · {ticket.eventId?.time || ''}
                          </span>
                          {ticket.eventId && (
                            <button
                              onClick={() => handleCopyBookingLink(ticket.eventId)}
                              className="mt-1.5 self-start inline-flex items-center gap-1 text-[10px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/80 px-2 py-0.5 rounded transition-colors cursor-pointer"
                            >
                              <Link2 size={10} /> Copy Booking Link
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Headcount */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-zinc-900 text-sm">{ticket.numberOfPeople} Guest(s)</span>
                          <span className="text-zinc-400 text-[10px] mt-0.5">
                            🤵 {ticket.maleCount} Stag(s) · 👩 {ticket.femaleCount} Girl(s)
                          </span>
                        </div>
                      </td>

                      {/* Paid */}
                      <td className="px-6 py-4 font-bold text-zinc-950 text-sm">
                        ₹{ticket.totalAmount?.toLocaleString('en-IN') || 0}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusBadgeClass(ticket.status)}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-currentColor" />
                          {getStatusLabel(ticket.status)}
                        </span>
                      </td>

                      {/* Controls */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {ticket.status === 'active' && (
                            <button
                              onClick={() => handleCheckIn(ticket)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:opacity-50 cursor-pointer"
                              disabled={isProcessing}
                            >
                              Check-In
                            </button>
                          )}
                          {ticket.status !== 'cancelled' && (
                            <button
                              onClick={() => handleCancel(ticket)}
                              className="px-3 py-1.5 bg-transparent border border-rose-200 hover:border-rose-500 hover:bg-rose-50 text-rose-600 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                              disabled={isProcessing}
                            >
                              <Ban size={10} /> Cancel
                            </button>
                          )}
                          <a
                            href={`/Tickets/${ticket.ticketId || ticket._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-zinc-50 border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 flex items-center gap-1 cursor-pointer"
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

          {/* Mobile Accordion Rows View (Shown on Mobile only) */}
          <div className="block md:hidden flex flex-col gap-2.5">
            {tickets.map(ticket => {
              const isExpanded = expandedTicketId === ticket._id;
              const isProcessing = actioningId === ticket._id;
              const dateStr = ticket.bookingDate || (ticket.eventId?.date ? new Date(ticket.eventId.date).toISOString().split('T')[0] : '');
              
              // Status styling indicators
              let borderStatusColor = 'bg-zinc-300';
              if (ticket.status === 'active') borderStatusColor = 'bg-emerald-500';
              if (ticket.status === 'used') borderStatusColor = 'bg-blue-500';
              if (ticket.status === 'cancelled') borderStatusColor = 'bg-rose-500';

              return (
                <div key={ticket._id} className="bg-white border border-zinc-200/80 rounded-xl overflow-hidden shadow-sm transition-all duration-200">
                  {/* Row Summary */}
                  <div 
                    onClick={() => toggleExpand(ticket._id)}
                    className="flex items-center justify-between p-3.5 cursor-pointer hover:bg-zinc-50/50 active:bg-zinc-50 select-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Left vertical status indicator strip */}
                      <div className={`w-1.5 h-8 rounded-full ${borderStatusColor} flex-shrink-0`} />
                      
                      <div className="text-left min-w-0">
                        <span className="text-[9px] font-bold text-zinc-400 font-mono tracking-wider">#{ticket.ticketId?.toUpperCase()}</span>
                        <h4 className="font-bold text-zinc-900 text-sm leading-none mt-0.5 truncate">{ticket.customerName || 'N/A'}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0 text-right">
                      <div>
                        <span className="font-bold text-zinc-900 text-xs block">{ticket.numberOfPeople} Guest{ticket.numberOfPeople > 1 ? 's' : ''}</span>
                        <span className="text-[10px] font-bold text-red-500 block mt-0.5">₹{ticket.totalAmount?.toLocaleString('en-IN') || 0}</span>
                      </div>
                      {/* Accordion rotation indicator */}
                      <svg 
                        className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-250 ${isExpanded ? 'rotate-180' : ''}`} 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor" 
                        strokeWidth="3"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Expandable Details Container */}
                  {isExpanded && (
                    <div className="border-t border-zinc-100 bg-zinc-50/40 p-4 text-left flex flex-col gap-3.5">
                      <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 text-xs">
                        <div>
                          <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-wider block">Phone Number</span>
                          {ticket.customerPhone ? (
                            <a href={`tel:${ticket.customerPhone}`} className="text-zinc-700 font-semibold hover:underline mt-0.5 block flex items-center gap-1">
                              <Phone size={10} className="text-zinc-400" /> {ticket.customerPhone}
                            </a>
                          ) : (
                            <span className="text-zinc-400 mt-0.5 block">N/A</span>
                          )}
                        </div>

                        <div>
                          <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-wider block">Pass Breakdown</span>
                          <span className="text-zinc-700 font-semibold mt-0.5 block">🤵 {ticket.maleCount} Stag · 👩 {ticket.femaleCount} Girl</span>
                        </div>

                        <div className="col-span-2">
                          <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-wider block">Event / Experience</span>
                          <span className="text-zinc-800 font-bold mt-0.5 block leading-tight">{ticket.eventId?.name || 'Deleted Event'}</span>
                          <span className="text-zinc-400 text-[10px] mt-0.5 block">📅 {dateStr} · {ticket.eventId?.time || 'F&B Timing'}</span>
                          {ticket.eventId && (
                            <button
                              onClick={() => handleCopyBookingLink(ticket.eventId)}
                              className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/80 px-2.5 py-1 rounded transition-colors cursor-pointer"
                            >
                              <Link2 size={10} /> Copy Booking Link
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expansion Actions Panel */}
                      <div className="flex items-center gap-2 mt-1 pt-3 border-t border-zinc-200/50">
                        {ticket.status === 'active' && (
                          <button
                            onClick={() => handleCheckIn(ticket)}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:opacity-50 cursor-pointer text-center"
                            disabled={isProcessing}
                          >
                            Check-In
                          </button>
                        )}
                        {ticket.status !== 'cancelled' && (
                          <button
                            onClick={() => handleCancel(ticket)}
                            className="flex-1 py-2 bg-transparent border border-rose-200 hover:border-rose-500 hover:bg-rose-50 text-rose-600 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-1 cursor-pointer"
                            disabled={isProcessing}
                          >
                            <Ban size={10} /> Cancel
                          </button>
                        )}
                        <a
                          href={`/Tickets/${ticket.ticketId || ticket._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer text-center"
                        >
                          View Pass <ArrowUpRight size={10} />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
