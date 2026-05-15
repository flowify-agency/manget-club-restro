'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BorderGlow from '../../components/BorderGlow';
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
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isRepeated, setIsRepeated] = useState(false);
  const [repeatedConfig, setRepeatedConfig] = useState({ days: [], weeks: 4, time: '6:00 PM - 11:00 PM' });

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
    setIsRepeated(false);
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
      };

      if (!isRepeated) {
        const url = editingId ? `/api/events/${editingId}` : '/api/events';
        const method = editingId ? 'PUT' : 'POST';

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadBase),
        });

        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Failed to save');
      } else {
        if (repeatedConfig.days.length === 0) {
          alert('Please select at least one day of the week');
          setSaving(false);
          return;
        }

        const datesToCreate = [];
        const today = new Date();
        today.setHours(0,0,0,0);
        
        for (let week = 0; week < repeatedConfig.weeks; week++) {
          for (const dayOfWeek of repeatedConfig.days) {
            const d = new Date(today);
            let diff = dayOfWeek - d.getDay();
            if (diff < 0) diff += 7; // Next occurrence
            d.setDate(d.getDate() + diff + (week * 7));
            datesToCreate.push(d.toISOString().split('T')[0]);
          }
        }

        if (!confirm(`This will generate ${datesToCreate.length} events for the next ${repeatedConfig.weeks} week(s). Proceed?`)) {
          setSaving(false);
          return;
        }

        for (const dateStr of datesToCreate) {
          await fetch('/api/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payloadBase, date: dateStr, time: repeatedConfig.time }),
          });
        }
      }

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
    try {
      const res = await fetch(`/api/events/${event._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !event.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        fetchEvents();
      }
    } catch {
      alert('Failed to update event');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        {/* Header */}
        <div className="admin-header">
          <h1 className="text-gold-gradient londrina-shadow-regular text-5xl uppercase tracking-wider">Event Management</h1>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <a href="/admin/events/ticketverifier" className="admin-add-btn" style={{ background: 'transparent', border: '1px solid var(--color-gold)', color: 'var(--color-gold)' }}>
              Ticket Verifier
            </a>
            <button className="admin-add-btn" onClick={openCreateForm}>
              <span style={{ fontSize: '1.1rem' }}>+</span>
              Create Event
            </button>
          </div>
        </div>

        {/* Event List */}
        {loading ? (
          <div className="admin-empty">
            <p>Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="admin-empty">
            <div style={{ fontSize: '3rem', opacity: 0.3, marginBottom: '0.5rem' }}>📋</div>
            <p>No events created yet</p>
          </div>
        ) : (
          <motion.div 
            className="admin-event-list"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
          >
            {events.map((event) => (
              <motion.div
                key={event._id}
                className="admin-event-item"
                variants={{
                  hidden: { opacity: 0, x: -20 },
                  visible: { opacity: 1, x: 0 }
                }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              >
                <div className="admin-event-info">
                  <h3>{event.name}</h3>
                  <div className="admin-event-meta">
                    <span>
                      {new Date(event.date).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </span>
                    <span>₹{event.pricePerPerson}/person</span>
                    <span>{event.currentBookings}/{event.maxCapacity} booked</span>
                  </div>
                </div>
                <div className="admin-event-actions">
                  <button
                    className={`admin-toggle-btn ${event.isActive ? 'active' : 'inactive'}`}
                    onClick={() => toggleActive(event)}
                  >
                    {event.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <button className="admin-edit-btn" onClick={() => openEditForm(event)}>
                    Edit
                  </button>
                  <button className="admin-edit-btn" onClick={() => openDuplicateForm(event)} style={{ borderColor: 'rgba(255,255,255,0.3)' }}>
                    Duplicate
                  </button>
                  <button className="admin-delete-btn" onClick={() => handleDelete(event._id)}>
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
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
                style={{ width: '100%', maxWidth: '600px', zIndex: 1 }}
              >
                <BorderGlow
                  className="admin-form-modal"
                  edgeSensitivity={40}
                  glowColor="349 84 54"
                  backgroundColor="#050505"
                  borderRadius={0}
                  glowRadius={30}
                  glowIntensity={1.5}
                  coneSpread={20}
                  animated={true}
                  colors={['#D72638', '#5227FF', '#111']}
                >
                  <h2 className="text-gold-gradient londrina-shadow-regular text-5xl uppercase" style={{ marginBottom: '2.5rem', letterSpacing: '-0.02em' }}>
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

                  {!editingId && (
                    <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', marginBottom: '0.5rem' }}>
                      <input 
                        type="checkbox" 
                        id="repeated-toggle" 
                        checked={isRepeated} 
                        onChange={(e) => setIsRepeated(e.target.checked)} 
                        style={{ width: 'auto', padding: 0 }}
                      />
                      <label htmlFor="repeated-toggle" style={{ margin: 0, cursor: 'pointer', color: 'var(--color-gold)' }}>
                        Repeated Events
                      </label>
                    </div>
                  )}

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
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.1)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
                      <label style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--color-gold)', fontFamily: 'var(--font-heading)' }}>Repeated Events</label>
                      
                      <div className="form-group">
                        <label>Select Days *</label>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, dIdx) => (
                            <label key={dIdx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '45px', height: '45px', background: repeatedConfig.days.includes(dIdx) ? 'var(--color-gold)' : 'transparent', color: repeatedConfig.days.includes(dIdx) ? 'black' : 'white', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>
                              <input 
                                type="checkbox" 
                                style={{ display: 'none' }}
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
                          <label>For how many weeks? *</label>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {[1, 2, 4, 8, 52].map(num => (
                              <button
                                key={num}
                                onClick={(e) => { e.preventDefault(); setRepeatedConfig(prev => ({ ...prev, weeks: num })); }}
                                style={{
                                  flex: 1,
                                  minWidth: '60px',
                                  padding: '12px 4px',
                                  background: repeatedConfig.weeks === num ? 'var(--color-gold)' : 'rgba(255, 255, 255, 0.02)',
                                  color: repeatedConfig.weeks === num ? 'black' : 'var(--color-text-primary)',
                                  border: '1px solid rgba(255,255,255,0.15)',
                                  cursor: 'pointer',
                                  borderRadius: '0',
                                  fontWeight: '600',
                                  fontFamily: 'var(--font-heading)',
                                  letterSpacing: '0.05em',
                                  fontSize: '0.8rem',
                                  transition: 'all 0.3s ease'
                                }}
                              >
                                {num === 52 ? 'LIFETIME' : `${num} ${num === 1 ? 'WEEK' : 'WEEKS'}`}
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
                    <label>Event Images</label>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        disabled={saving || uploading}
                        style={{ flex: 1, padding: '10px', background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed rgba(255, 255, 255, 0.2)', cursor: 'pointer' }}
                      />
                    </div>
                    {uploading && <span style={{ fontSize: '0.75rem', color: 'var(--color-gold)', marginTop: '4px' }}>Uploading image...</span>}
                    
                    {formData.images && formData.images.length > 0 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px', marginTop: '15px' }}>
                        {formData.images.map((imgUrl, idx) => (
                          <div key={idx} style={{ position: 'relative', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', aspectRatio: '1/1', background: '#111' }}>
                            <img 
                              src={imgUrl} 
                              alt={`Preview ${idx + 1}`} 
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                            />
                            <button
                              onClick={(e) => { e.preventDefault(); removeImage(idx); }}
                              style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', width: '24px', height: '24px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}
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

                  <button
                    className="admin-save-btn"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
                  </button>
                  <button
                    className="admin-cancel-btn"
                    onClick={() => setShowForm(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
                </BorderGlow>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
