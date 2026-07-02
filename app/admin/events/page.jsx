'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BorderGlow from '../../components/BorderGlow';
import TicketVerifier from './ticketverifier/page';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  DollarSign, 
  Copy, 
  Edit3, 
  Trash2, 
  Plus, 
  QrCode, 
  Eye, 
  EyeOff, 
  Image as ImageIcon,
  Check,
  X,
  Link2
} from 'lucide-react';
import './AdminEvents.css';

const emptyForm = {
  name: '',
  description: '',
  date: '',
  time: '6:00 PM - 11:00 PM',
  pricePerPerson: '',
  maxCapacity: '100',
  coverImage: '',
  images: [],
  venue: 'Magnet Club & Restro, G.V Mall, Boring Road, Patna',
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'hidden'
  const [showVerifier, setShowVerifier] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isRepeated, setIsRepeated] = useState(false);
  const [repeatedConfig, setRepeatedConfig] = useState({ days: [], weeks: 4, time: '6:00 PM - 11:00 PM' });

  const handleCopyBookingLink = (eventId) => {
    if (!eventId) return;
    const url = `${window.location.origin}/Tickets?book=${eventId}`;
    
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

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formDataObj = new FormData();
    formDataObj.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formDataObj,
      });
      const data = await res.json();
      if (data.success) {
        setFormData(prev => {
          const newImages = [...(prev.images || []), data.url];
          return {
            ...prev,
            images: newImages,
            coverImage: prev.coverImage || data.url
          };
        });
      } else {
        alert(data.error || 'Failed to upload image');
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    const params = new URLSearchParams(window.location.search);
    if (params.get('verify') === 'true') {
      setShowVerifier(true);
    }
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      const data = await res.json();
      if (data.success) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const removeImage = (indexToRemove) => {
    setFormData(prev => {
      const newImages = (prev.images || []).filter((_, i) => i !== indexToRemove);
      return {
        ...prev,
        images: newImages,
        coverImage: newImages.length > 0 ? newImages[0] : ''
      };
    });
  };

  const openCreateForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setIsRepeated(false);
    setRepeatedConfig({ days: [], weeks: 4, time: '6:00 PM - 11:00 PM' });
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setFormData({
      name: event.name,
      description: event.description || '',
      date: event.date ? new Date(event.date).toISOString().split('T')[0] : '',
      time: event.time || '6:00 PM - 11:00 PM',
      pricePerPerson: event.pricePerPerson?.toString() || '',
      maxCapacity: event.maxCapacity?.toString() || '100',
      coverImage: event.coverImage || '',
      images: event.images || (event.coverImage ? [event.coverImage] : []),
      venue: event.venue || 'Magnet Club & Restro, G.V Mall, Boring Road, Patna',
    });
    setEditingId(event._id);
    setIsRepeated(event.isRecurring || false);
    setRepeatedConfig({
      days: event.recurringDays || [],
      weeks: 4,
      time: event.time || '6:00 PM - 11:00 PM'
    });
    setShowForm(true);
  };

  const openDuplicateForm = (event) => {
    setFormData({
      name: event.name,
      description: event.description || '',
      date: '',
      time: event.time || '6:00 PM - 11:00 PM',
      pricePerPerson: event.pricePerPerson?.toString() || '',
      maxCapacity: event.maxCapacity?.toString() || '100',
      coverImage: event.coverImage || '',
      images: event.images || (event.coverImage ? [event.coverImage] : []),
      venue: event.venue || 'Magnet Club & Restro, G.V Mall, Boring Road, Patna',
    });
    setEditingId(null);
    setIsRepeated(false);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.pricePerPerson) {
      alert('Please fill in name and price');
      return;
    }
    if (!isRepeated && !formData.date) {
      alert('Please select a date');
      return;
    }

    setSaving(true);
    try {
      const payloadBase = {
        ...formData,
        pricePerPerson: Number(formData.pricePerPerson),
        maxCapacity: Number(formData.maxCapacity),
        isRecurring: isRepeated,
        recurringDays: isRepeated ? repeatedConfig.days : [],
        startDate: isRepeated ? new Date().toISOString() : undefined,
      };

      const url = editingId ? `/api/events/${editingId}` : '/api/events';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBase),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to save');

      setShowForm(false);
      fetchEvents();
      setIsRepeated(false);
      setRepeatedConfig({ days: [], weeks: 4, time: '6:00 PM - 11:00 PM' });
    } catch (err) {
      alert(err.message || 'Failed to save event');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event? This cannot be undone.')) return;

    try {
      const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchEvents();
      }
    } catch {
      alert('Failed to delete event');
    }
  };

  const toggleActive = async (event) => {
    const originalIsActive = event.isActive;
    const newIsActive = !originalIsActive;

    // 1. Optimistic UI Update: instantly update state to make UI responsive (0ms delay)
    setEvents(prev => prev.map(e => e._id === event._id ? { ...e, isActive: newIsActive } : e));

    try {
      // 2. Execute database mutation in the background
      const res = await fetch(`/api/events/${event._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: newIsActive }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Server error');
      }
      
      // 3. Silently fetch fresh events in background to ensure client state is 100% in sync
      const refreshRes = await fetch('/api/events');
      const refreshData = await refreshRes.json();
      if (refreshData.success) {
        setEvents(refreshData.events);
      }
    } catch (err) {
      // 4. Rollback UI state if the request fails
      setEvents(prev => prev.map(e => e._id === event._id ? { ...e, isActive: originalIsActive } : e));
      alert('Failed to update event status: ' + err.message);
    }
  };

  const filteredEvents = events.filter(e => {
    if (activeTab === 'active') {
      return e.isActive !== false;
    } else {
      return e.isActive === false;
    }
  });

  return (
    <div className="admin-page">
      <div className="admin-container">
        {/* Header */}
        <div className="admin-header">
          <div className="admin-header-left">
            <h1 className="text-white londrina-shadow-regular uppercase tracking-wider inline-block">
              Event Dashboard
            </h1>
            <span className="admin-header-count">
              {filteredEvents.length} {filteredEvents.length === 1 ? 'Event' : 'Events'}
            </span>
          </div>
          
          <div className="admin-header-actions">
            <button onClick={() => setShowVerifier(true)} className="admin-action-btn-glass">
              <QrCode size={14} />
              <span>Ticket Verifier</span>
            </button>
            <button className="admin-action-btn-primary" onClick={openCreateForm}>
              <Plus size={14} />
              <span>Create Event</span>
            </button>
          </div>
        </div>

        {/* Custom Tab Navigation */}
        <div className="flex border-b border-zinc-800 mb-8 gap-6">
          <button 
            onClick={() => setActiveTab('active')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider relative transition-all duration-200 ${
              activeTab === 'active' ? 'text-emerald-500 font-extrabold' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Active Events
            <span className={`ml-2 px-1.5 py-0.5 text-[9px] rounded font-extrabold transition-all ${
              activeTab === 'active' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-zinc-900 border border-zinc-800 text-zinc-600'
            }`}>
              {events.filter(e => e.isActive !== false).length}
            </span>
            {activeTab === 'active' && (
              <motion.div 
                layoutId="activeTabUnderline" 
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-emerald-500"
              />
            )}
          </button>
          
          <button 
            onClick={() => setActiveTab('hidden')}
            className={`pb-3 text-xs font-bold uppercase tracking-wider relative transition-all duration-200 ${
              activeTab === 'hidden' ? 'text-rose-500 font-extrabold' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Hidden Events
            <span className={`ml-2 px-1.5 py-0.5 text-[9px] rounded font-extrabold transition-all ${
              activeTab === 'hidden' ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400' : 'bg-zinc-900 border border-zinc-800 text-zinc-600'
            }`}>
              {events.filter(e => e.isActive === false).length}
            </span>
            {activeTab === 'hidden' && (
              <motion.div 
                layoutId="activeTabUnderline" 
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-rose-500"
              />
            )}
          </button>
        </div>

        {/* Event List */}
        {loading ? (
          <div className="admin-empty">
            <div className="w-8 h-8 border-2 border-t-transparent border-emerald-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p>Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="admin-empty">
            <div className="admin-empty-icon" style={activeTab === 'hidden' ? { filter: 'grayscale(1)', opacity: 0.4 } : undefined}>
              {activeTab === 'active' ? '📅' : '👁️‍🗨️'}
            </div>
            <p>{activeTab === 'active' ? 'No active events created yet' : 'No hidden events found'}</p>
          </div>
        ) : (
          <motion.div 
            className="admin-event-grid"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.08 }
              }
            }}
          >
            {filteredEvents.map((event) => {
              const bookingPercent = Math.min(100, Math.max(0, (event.currentBookings / event.maxCapacity) * 100)) || 0;
              
              return (
                <motion.div
                  key={event._id}
                  className="event-card"
                  variants={{
                    hidden: { opacity: 0, y: 15 },
                    visible: { opacity: 1, y: 0 }
                  }}
                  transition={{ type: 'spring', damping: 25, stiffness: 260 }}
                >
                  {/* Floating Active Capsule */}
                  <span className={`event-card-status ${event.isActive ? 'active' : 'inactive'}`}>
                    {event.isActive ? 'Active' : 'Inactive'}
                  </span>

                  {/* Card Cover Viewport */}
                  <div className="event-card-cover-wrap">
                    {event.coverImage ? (
                      <img src={event.coverImage} className="event-card-cover" alt={event.name} />
                    ) : (
                      <div className="event-card-placeholder-cover">
                        <ImageIcon size={28} />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-600">
                          No Cover Image
                        </span>
                      </div>
                    )}
                    <div className="event-card-cover-overlay" />
                  </div>

                  <div className="event-card-content">
                    <h3 className="event-card-title">{event.name}</h3>

                    {/* Metadata items list */}
                    <div className="event-card-meta">
                      <div className="event-meta-row">
                        <Calendar size={13} />
                        <span>
                          {event.isRecurring ? (
                            <span className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                              Every {event.recurringDays.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ')}
                            </span>
                          ) : (
                            new Date(event.date).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric'
                            })
                          )}
                        </span>
                      </div>
                      <div className="event-meta-row">
                        <Clock size={13} />
                        <span>{event.time}</span>
                      </div>
                      <div className="event-meta-row">
                        <DollarSign size={13} />
                        <span>₹{event.pricePerPerson} per person</span>
                      </div>
                      <div className="event-meta-row">
                        <MapPin size={13} />
                        <span className="truncate">{event.venue}</span>
                      </div>
                    </div>

                    {/* Capacity progress meter */}
                    {event.isRecurring ? (
                      <div className="event-card-capacity">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-1.5">
                          <span className="text-zinc-500">Bookings</span>
                          <span className="text-emerald-400">Recurring Series</span>
                        </div>
                        <div className="capacity-bar-track">
                          <div className="capacity-bar-fill" style={{ width: '100%' }} />
                        </div>
                      </div>
                    ) : (
                      <div className="event-card-capacity">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-1.5">
                          <span className="text-zinc-500">Bookings</span>
                          <span className="text-emerald-400">{event.currentBookings} / {event.maxCapacity} Booked</span>
                        </div>
                        <div className="capacity-bar-track">
                          <div className="capacity-bar-fill" style={{ width: `${bookingPercent}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tactical Action Grid */}
                  <div className="event-card-actions">
                    <button
                      className="action-active"
                      onClick={() => toggleActive(event)}
                      title={event.isActive ? "Deactivate" : "Activate"}
                    >
                      {event.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button className="action-link" onClick={() => handleCopyBookingLink(event._id)} title="Copy Booking Link">
                      <Link2 size={14} />
                    </button>
                    <button className="action-edit" onClick={() => openEditForm(event)} title="Edit Event">
                      <Edit3 size={14} />
                    </button>
                    <button className="action-duplicate" onClick={() => openDuplicateForm(event)} title="Duplicate Event">
                      <Copy size={14} />
                    </button>
                    <button className="action-delete" onClick={() => handleDelete(event._id)} title="Delete Event">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Create/Edit Form Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              className="admin-form-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div className="admin-form-backdrop" onClick={() => !saving && setShowForm(false)} />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="event-form-drawer-wrap"
              >
                <BorderGlow
                  className="admin-form-modal"
                  edgeSensitivity={40}
                  glowColor="142 70 45"
                  backgroundColor="var(--admin-bg-surface)"
                  borderRadius={0}
                  glowRadius={30}
                  glowIntensity={1.5}
                  coneSpread={20}
                  animated={true}
                  colors={['var(--admin-accent)', 'var(--admin-bg-void)', 'var(--admin-bg-surface)']}
                >
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="admin-form-close-btn"
                    disabled={saving}
                    title="Close Panel"
                  >
                    <X size={18} />
                  </button>

                  <h2 className="text-white londrina-shadow-regular uppercase">
                    {editingId ? 'Edit Event' : 'New Event'}
                  </h2>

                  <div className="admin-form">
                    <div className="form-group">
                      <label>Event Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Saturday Night Fever"
                        disabled={saving}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="An unforgettable night of music and dining..."
                        disabled={saving}
                      />
                    </div>

                    <div className="form-group repeated-events-row">
                      <input 
                        type="checkbox" 
                        id="repeated-toggle" 
                        checked={isRepeated} 
                        onChange={(e) => setIsRepeated(e.target.checked)} 
                        className="repeated-checkbox"
                      />
                      <label htmlFor="repeated-toggle" className="repeated-label">
                        Repeated Events
                      </label>
                    </div>

                    {!isRepeated ? (
                      <div className="admin-form-row">
                        <div className="form-group">
                          <label>Date *</label>
                          <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            disabled={saving}
                          />
                        </div>
                        <div className="form-group">
                          <label>Time</label>
                          <input
                            type="text"
                            name="time"
                            value={formData.time}
                            onChange={handleChange}
                            placeholder="6:00 PM - 11:00 PM"
                            disabled={saving}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="repeated-config-panel">
                        <label className="repeated-config-title">Repeated Configurations</label>
                        
                        <div className="form-group">
                          <label>Select Days *</label>
                          <div className="repeated-days-grid">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, dIdx) => (
                              <label 
                                key={dIdx} 
                                className={`day-select-btn ${repeatedConfig.days.includes(dIdx) ? 'active' : ''}`}
                              >
                                <input 
                                  type="checkbox" 
                                  checked={repeatedConfig.days.includes(dIdx)}
                                  onChange={(e) => {
                                    if (e.target.checked) setRepeatedConfig(prev => ({ ...prev, days: [...prev.days, dIdx] }));
                                    else setRepeatedConfig(prev => ({ ...prev, days: prev.days.filter(d => d !== dIdx) }));
                                  }}
                                />
                                {day}
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="admin-form-row">
                          <div className="form-group">
                            <label>Duration (Weeks) *</label>
                            <div className="repeated-days-grid">
                              {[1, 2, 4, 8, 52].map(num => (
                                <button
                                  key={num}
                                  onClick={(e) => { e.preventDefault(); setRepeatedConfig(prev => ({ ...prev, weeks: num })); }}
                                  className={`duration-select-btn ${repeatedConfig.weeks === num ? 'active' : ''}`}
                                >
                                  {num === 52 ? 'LIFETIME' : `${num} ${num === 1 ? 'WK' : 'WKS'}`}
                                </button>
                              ))}
                            </div>
                          </div>
                          
                          <div className="form-group">
                            <label>Time</label>
                            <input
                              type="text"
                              value={repeatedConfig.time}
                              onChange={(e) => setRepeatedConfig(prev => ({ ...prev, time: e.target.value }))}
                              placeholder="6:00 PM - 11:00 PM"
                              disabled={saving}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="admin-form-row">
                      <div className="form-group">
                        <label>Price Per Person (₹) *</label>
                        <input
                          type="number"
                          name="pricePerPerson"
                          value={formData.pricePerPerson}
                          onChange={handleChange}
                          placeholder="1500"
                          min="0"
                          disabled={saving}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Max Capacity</label>
                        <input
                          type="number"
                          name="maxCapacity"
                          value={formData.maxCapacity}
                          onChange={handleChange}
                          placeholder="100"
                          min="1"
                          disabled={saving}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Event Cover Image</label>
                      <div className="flex gap-2 items-center">
                        <label className="event-upload-area w-full">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            disabled={saving || uploading}
                            className="hidden"
                          />
                          <div className="event-upload-placeholder">
                            <ImageIcon size={18} />
                            <span>{uploading ? 'Uploading image...' : 'Choose image file'}</span>
                          </div>
                        </label>
                      </div>
                      
                      {formData.images && formData.images.length > 0 && (
                        <div className="preview-images-grid">
                          {formData.images.map((imgUrl, idx) => (
                            <div key={idx} className="preview-image-item">
                              <img 
                                src={imgUrl} 
                                alt={`Preview ${idx + 1}`} 
                              />
                              <button
                                onClick={(e) => { e.preventDefault(); removeImage(idx); }}
                                className="remove-preview-img-btn"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Venue</label>
                      <input
                        type="text"
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        disabled={saving}
                      />
                    </div>

                    <div className="flex flex-col gap-2 mt-4">
                      <button
                        className="admin-save-btn w-full"
                        onClick={handleSave}
                        disabled={saving}
                      >
                        {saving ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
                      </button>
                      <button
                        className="admin-cancel-btn w-full"
                        onClick={() => setShowForm(false)}
                        disabled={saving}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </BorderGlow>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Ticket Verifier Slide-in Drawer */}
        <AnimatePresence>
          {showVerifier && (
            <motion.div
              className="verifier-slide-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVerifier(false)}
            >
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 26, stiffness: 220 }}
                className="verifier-drawer"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Floating Close Button */}
                <button
                  onClick={() => setShowVerifier(false)}
                  className="verifier-close-btn"
                >
                  ×
                </button>
                
                {/* Embedded Verifier */}
                <div className="verifier-body">
                  <TicketVerifier />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
