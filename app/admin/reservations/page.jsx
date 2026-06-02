"use client";

import { useState, useEffect } from "react";
import { 
  Search, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  ShieldCheck, 
  AlertCircle, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  CalendarRange, 
  IndianRupee
} from "lucide-react";
import "./ReservationsAdmin.css";

// Deterministic ID generator to match client pass ticket
const getShortId = (mongoId, bookingType) => {
  if (!mongoId) return bookingType === "table" ? "TB0000" : "PL0000";
  const lastFourHex = mongoId.slice(-4);
  const num = parseInt(lastFourHex, 16);
  const code = (isNaN(num) ? 0 : num) % 9000 + 1000;
  const prefix = bookingType === "table" ? "TB" : "PL";
  return `${prefix}${code}`;
};

// Robust duration extractor from timeSlot or specialRequests
const getDuration = (res) => {
  if (res.specialRequests) {
    const specMatch = res.specialRequests.match(/Duration:\s*(\d+)/i);
    if (specMatch) return parseInt(specMatch[1]);
  }
  if (res.timeSlot) {
    const match = res.timeSlot.match(/\((\d+)\s*Hour/i);
    if (match) return parseInt(match[1]);
  }
  return 3; // Fallback duration
};

export default function AdminReservationsPage() {
  const [activeTab, setActiveTab] = useState("table"); // "table" or "private_space"
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all", "confirmed", "completed", "cancelled", "pending"
  const [actionLoading, setActionLoading] = useState(null); // Tracks ID of reservation updating

  // Sorting & Row Selection States
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  // Fetch reservations from API
  const fetchReservations = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/reservations");
      const data = await res.json();
      if (data.success && data.reservations) {
        setReservations(data.reservations);
      }
    } catch (error) {
      console.error("Failed to fetch reservations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  // Update reservation status in DB
  const handleUpdateStatus = async (id, status) => {
    try {
      setActionLoading(id);
      const res = await fetch("/api/reservations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });
      const data = await res.json();
      if (data.success) {
        // Update local state without full reload
        setReservations(prev => 
          prev.map(r => r._id === id ? { ...r, status } : r)
        );
      } else {
        alert(data.error || "Failed to update status.");
      }
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Error processing status update.");
    } finally {
      setActionLoading(null);
    }
  };

  // Sort and Selection Helpers
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const renderSortArrow = (key) => {
    if (sortConfig.key !== key) return <span className="sort-arrow-inactive"> ↑↓</span>;
    return sortConfig.direction === 'asc' ? <span className="sort-arrow-active"> ↑</span> : <span className="sort-arrow-active"> ↓</span>;
  };

  const toggleSelectRow = (id) => {
    setSelectedRowIds(prev => 
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (itemsToSelect) => {
    if (selectedRowIds.length === itemsToSelect.length) {
      setSelectedRowIds([]);
    } else {
      setSelectedRowIds(itemsToSelect.map(item => item._id));
    }
  };

  const handleBulkUpdateStatus = async (status) => {
    if (selectedRowIds.length === 0) return;
    setActionLoading('bulk');
    let successCount = 0;
    try {
      for (const id of selectedRowIds) {
        const res = await fetch("/api/reservations", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status })
        });
        if (res.ok) {
          successCount++;
        }
      }
      // Update local state without full reload
      setReservations(prev => 
        prev.map(r => selectedRowIds.includes(r._id) ? { ...r, status } : r)
      );
      setSelectedRowIds([]);
      alert(`Successfully updated ${successCount} reservations to ${status.toUpperCase()}.`);
    } catch (error) {
      console.error("Bulk status update failed:", error);
      alert("Failed to complete bulk update.");
    } finally {
      setActionLoading(null);
    }
  };

  // Filter reservations based on active tab and search/filter inputs
  const filteredReservations = reservations.filter(r => {
    // 1. Tab filter
    if (r.bookingType !== activeTab) return false;

    // 2. Search query filter (name or phone)
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const nameMatch = r.name?.toLowerCase().includes(q);
      const phoneMatch = r.phone?.includes(q);
      const shortIdMatch = getShortId(r._id, r.bookingType).toLowerCase().includes(q);
      if (!nameMatch && !phoneMatch && !shortIdMatch) return false;
    }

    // 3. Status filter
    if (statusFilter !== "all") {
      if (r.status !== statusFilter) return false;
    }

    return true;
  });

  // Sorted reservations
  const sortedReservations = [...filteredReservations].sort((a, b) => {
    let aValue = a[sortConfig.key];
    let bValue = b[sortConfig.key];
    
    if (sortConfig.key === 'id') {
      aValue = getShortId(a._id, a.bookingType);
      bValue = getShortId(b._id, b.bookingType);
    } else if (sortConfig.key === 'duration') {
      aValue = getDuration(a);
      bValue = getDuration(b);
    } else if (sortConfig.key === 'deposit') {
      aValue = a.bookingType === "table" ? (a.guestsCount * 200) : (getDuration(a) * 1000);
      bValue = b.bookingType === "table" ? (b.guestsCount * 200) : (getDuration(b) * 1000);
    }
    
    if (typeof aValue === 'string') {
      return sortConfig.direction === 'asc' 
        ? aValue.localeCompare(bValue) 
        : bValue.localeCompare(aValue);
    }
    
    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Calculate statistics for Private Space tab
  const getPrivateSpaceStats = () => {
    const spaceList = reservations.filter(r => r.bookingType === "private_space");
    const active = spaceList.filter(r => r.status === "confirmed" || r.status === "pending").length;
    const completed = spaceList.filter(r => r.status === "completed").length;
    const cancelled = spaceList.filter(r => r.status === "cancelled").length;
    const revenue = spaceList
      .filter(r => r.status !== "cancelled")
      .reduce((sum, r) => sum + (getDuration(r) * 1000), 0);

    return { total: spaceList.length, active, completed, cancelled, revenue };
  };

  // Calculate statistics for Table tab
  const getTableStats = () => {
    const tableList = reservations.filter(r => r.bookingType === "table");
    const active = tableList.filter(r => r.status === "confirmed" || r.status === "pending").length;
    const completed = tableList.filter(r => r.status === "completed").length;
    const cancelled = tableList.filter(r => r.status === "cancelled").length;
    const revenue = tableList
      .filter(r => r.status !== "cancelled")
      .reduce((sum, r) => sum + ((r.guestsCount || 0) * 200), 0);

    return { total: tableList.length, active, completed, cancelled, revenue };
  };

  const spaceStats = getPrivateSpaceStats();
  const tableStats = getTableStats();

  return (
    <div className="res-admin-container">
      {/* Header section matching Tactical Console style */}
      <div className="res-admin-header">
        <p className="res-admin-subtitle">HQ OPERATIONAL GATEWAY</p>
        <h1 className="res-admin-title londrina-shadow-regular text-4xl uppercase tracking-wider">
          Reservations Console
        </h1>
      </div>

      {/* Main Tabs Navigation */}
      <div className="res-tabs">
        <button 
          onClick={() => {
            setActiveTab("table");
            setStatusFilter("all");
            setSelectedRowIds([]);
          }}
          className={`res-tab-btn ${activeTab === "table" ? "active" : ""}`}
        >
          Table Options
        </button>
        <button 
          onClick={() => {
            setActiveTab("private_space");
            setStatusFilter("all");
            setSelectedRowIds([]);
          }}
          className={`res-tab-btn ${activeTab === "private_space" ? "active" : ""}`}
        >
          Private Space
        </button>
      </div>

      {/* Statistics Cards Grid */}
      <div className="res-stats-grid">
        <div className="res-stat-card">
          <div className="res-stat-header">
            <div className="res-stat-icon-wrapper">
              <CalendarRange size={16} />
            </div>
            <span className="res-stat-label">Total Bookings</span>
          </div>
          <span className="res-stat-value">
            {activeTab === "table" ? tableStats.total : spaceStats.total}
          </span>
          <span className="res-stat-desc">All-time reservations registered</span>
        </div>

        <div className="res-stat-card">
          <div className="res-stat-header">
            <div className="res-stat-icon-wrapper">
              <ShieldCheck size={16} className="text-emerald-500" />
            </div>
            <span className="res-stat-label">Active Passes</span>
          </div>
          <span className="res-stat-value text-emerald-500">
            {activeTab === "table" ? tableStats.active : spaceStats.active}
          </span>
          <span className="res-stat-desc">Confirmed / pending check-in</span>
        </div>

        <div className="res-stat-card">
          <div className="res-stat-header">
            <div className="res-stat-icon-wrapper">
              <CheckCircle2 size={16} className="text-blue-500" />
            </div>
            <span className="res-stat-label">Seated Sessions</span>
          </div>
          <span className="res-stat-value text-blue-500">
            {activeTab === "table" ? tableStats.completed : spaceStats.completed}
          </span>
          <span className="res-stat-desc">Checked-in & seated sessions</span>
        </div>

        <div className="res-stat-card">
          <div className="res-stat-header">
            <div className="res-stat-icon-wrapper">
              <IndianRupee size={16} className="text-amber-500" />
            </div>
            <span className="res-stat-label">Cover / Deposit</span>
          </div>
          <span className="res-stat-value text-amber-500 font-mono">
            ₹{activeTab === "table" ? tableStats.revenue.toLocaleString("en-IN") : spaceStats.revenue.toLocaleString("en-IN")}
          </span>
          <span className="res-stat-desc">Excluding cancelled bookings</span>
        </div>
      </div>

      {/* Filters and Controls panel */}
      <div className="res-control-panel">
        <div className="res-filters-row">
          {/* Search bar */}
          <div className="res-search-wrapper">
            <Search size={16} className="res-search-icon" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH NAME, PHONE OR ID..."
              className="res-search-input"
            />
          </div>

          {/* Status pills selector */}
          <div className="res-status-filters">
            {[
              { value: "all", label: "ALL" },
              { value: "confirmed", label: "CONFIRMED" },
              { value: "pending", label: "PENDING" },
              { value: "completed", label: "COMPLETED" },
              { value: "cancelled", label: "CANCELLED" }
            ].map(pill => (
              <button
                key={pill.value}
                onClick={() => setStatusFilter(pill.value)}
                className={`res-filter-pill ${statusFilter === pill.value ? "active" : ""}`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Database Table layout */}
      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      ) : filteredReservations.length === 0 ? (
        <div className="res-empty-state">
          <AlertCircle size={48} className="mx-auto text-zinc-600 mb-4" />
          <p className="res-empty-text font-bold uppercase tracking-wider">
            No matching reservations found
          </p>
        </div>
      ) : (
        <div className="res-table-wrapper">
          {selectedRowIds.length > 0 && (
            <div className="table-bulk-actions-bar">
              <span className="bulk-actions-count">{selectedRowIds.length} reservations selected</span>
              <div className="bulk-actions-btn-group">
                <button 
                  onClick={() => handleBulkUpdateStatus("confirmed")} 
                  className="bulk-action-btn primary-action"
                  disabled={actionLoading === 'bulk'}
                >
                  Bulk Confirm
                </button>
                <button 
                  onClick={() => handleBulkUpdateStatus("completed")} 
                  className="bulk-action-btn primary-action"
                  disabled={actionLoading === 'bulk'}
                >
                  Bulk Complete
                </button>
                <button 
                  onClick={() => handleBulkUpdateStatus("cancelled")} 
                  className="bulk-action-btn danger-action"
                  disabled={actionLoading === 'bulk'}
                >
                  Bulk Cancel
                </button>
                <button 
                  onClick={() => setSelectedRowIds([])} 
                  className="bulk-action-btn secondary-action"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <table className="res-table">
            <thead>
              <tr>
                <th className="sticky-col checkbox-cell">
                  <input 
                    type="checkbox"
                    checked={sortedReservations.length > 0 && selectedRowIds.length === sortedReservations.length}
                    onChange={() => toggleSelectAll(sortedReservations)}
                    className="table-checkbox"
                  />
                </th>
                <th onClick={() => requestSort('id')} className="sortable-header">ID {renderSortArrow('id')}</th>
                <th>Customer Name & Contact</th>
                <th onClick={() => requestSort('date')} className="sortable-header">Date & Time Slot {renderSortArrow('date')}</th>
                {activeTab === "table" ? (
                  <>
                    <th>Seating Zone & Table</th>
                    <th>Guests</th>
                  </>
                ) : (
                  <th onClick={() => requestSort('duration')} className="sortable-header">Duration {renderSortArrow('duration')}</th>
                )}
                <th onClick={() => requestSort('deposit')} className="sortable-header">Cover / Deposit {renderSortArrow('deposit')}</th>
                <th onClick={() => requestSort('status')} className="sortable-header">Status {renderSortArrow('status')}</th>
                <th>Tactical Control</th>
              </tr>
            </thead>
            <tbody>
              {sortedReservations.map(res => {
                const shortId = getShortId(res._id, res.bookingType);
                const duration = getDuration(res);
                const isMutating = actionLoading === res._id;
                const isSelected = selectedRowIds.includes(res._id);
                const coverAmount = res.bookingType === "table" ? (res.guestsCount * 200) : (duration * 1000);

                return (
                  <tr key={res._id} className={isSelected ? 'row-selected' : ''}>
                    {/* Checkbox selector */}
                    <td className="sticky-col checkbox-cell">
                      <input 
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectRow(res._id)}
                        className="table-checkbox"
                      />
                    </td>

                    {/* Short ticket ID tag */}
                    <td>
                      <span className="res-id-tag">{shortId}</span>
                    </td>

                    {/* Customer data */}
                    <td>
                      <div className="res-customer-info">
                        <span className="res-customer-name">{res.name}</span>
                        <span className="res-customer-phone">{res.phone}</span>
                      </div>
                    </td>

                    {/* Date & Time slot */}
                    <td>
                      <div className="flex flex-col">
                        <span className="res-date-display font-medium">
                          {new Date(res.date).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric"
                          })}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono">
                          {res.timeSlot?.split(" (")[0] || res.timeSlot}
                        </span>
                      </div>
                    </td>

                    {/* Seating Details or Duration column */}
                    {res.bookingType === "table" ? (
                      <>
                        <td>
                          <div className="flex flex-col">
                            <span className="font-bold text-zinc-800 uppercase text-[11px]">
                              {res.zoneName || "Dining Room"}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono">
                              Table {res.tableNumber || "Auto"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="font-mono text-[11px] text-zinc-600 font-bold">
                            {res.guestsCount} People
                          </span>
                        </td>
                      </>
                    ) : (
                      <td>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {duration} hr{duration > 1 ? "s" : ""}
                        </span>
                      </td>
                    )}

                    {/* Calculated total amount paid */}
                    <td>
                      <span className="font-bold text-emerald-600 font-mono">
                        ₹{coverAmount.toLocaleString("en-IN")}
                      </span>
                    </td>

                    {/* Status Label badge */}
                    <td>
                      <span className={`status-badge ${res.status}`}>
                        {res.status}
                      </span>
                    </td>

                    {/* Control buttons */}
                    <td>
                      <div className="res-actions">
                        {isMutating ? (
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest animate-pulse">
                            Updating...
                          </span>
                        ) : (
                          <>
                            {/* Confirm Button: Only show if pending */}
                            {res.status === "pending" && (
                              <button
                                onClick={() => handleUpdateStatus(res._id, "confirmed")}
                                className="res-btn btn-confirm"
                                title="Confirm Reservation"
                              >
                                <ShieldCheck size={11} /> Confirm
                              </button>
                            )}

                            {/* Complete Button: Show if confirmed or pending */}
                            {(res.status === "confirmed" || res.status === "pending") && (
                              <button
                                onClick={() => handleUpdateStatus(res._id, "completed")}
                                className="res-btn btn-complete"
                                title="Complete Session"
                              >
                                <CheckCircle2 size={11} /> Seated
                              </button>
                            )}

                            {/* Cancel Button: Show if confirmed or pending */}
                            {(res.status === "confirmed" || res.status === "pending") && (
                              <button
                                onClick={() => handleUpdateStatus(res._id, "cancelled")}
                                className="res-btn btn-cancel"
                                title="Cancel Reservation"
                              >
                                <XCircle size={11} /> Cancel
                              </button>
                            )}

                            {/* Restore Button: Show if cancelled or completed to revert to confirmed */}
                            {(res.status === "cancelled" || res.status === "completed") && (
                              <button
                                onClick={() => handleUpdateStatus(res._id, "confirmed")}
                                className="res-btn btn-restore"
                                title="Restore Status"
                              >
                                <RotateCcw size={11} /> Restore
                              </button>
                            )}
                          </>
                        )}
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
