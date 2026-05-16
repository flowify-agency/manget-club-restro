'use client';

import { useState, useEffect, useRef } from 'react';
import './menu.css';

export default function AdminMenuPage() {
  const [activeTab, setActiveTab] = useState('menu');

  // Data
  const [tables, setTables] = useState([]);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Menu form
  const [menuData, setMenuData] = useState({
    name: '', category: '', price: '', description: '', isVeg: true, isAvailable: true,
  });

  // Table form
  const [tableData, setTableData] = useState({ tableNumber: '', seatingCapacity: '' });

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [catAdding, setCatAdding] = useState(false);
  const [catError, setCatError] = useState('');
  const catInputRef = useRef(null);

  // UI states
  const [menuSubmitting, setMenuSubmitting] = useState(false);
  const [tableSubmitting, setTableSubmitting] = useState(false);
  const [menuSuccess, setMenuSuccess] = useState(false);
  const [tableSuccess, setTableSuccess] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { fetchData(); }, []);

  // Focus input when modal opens
  useEffect(() => {
    if (catModalOpen) {
      setTimeout(() => catInputRef.current?.focus(), 80);
    }
  }, [catModalOpen]);

  // Close modal on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') closeCatModal(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [tablesRes, menuRes, catsRes] = await Promise.all([
      fetch('/api/tables').then(r => r.json()),
      fetch('/api/menu').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]);
    if (tablesRes.success) setTables(tablesRes.data);
    if (menuRes.success) setItems(menuRes.data);
    if (catsRes.success) setCategories(catsRes.data);
    setLoading(false);
  };

  const openCatModal = () => {
    setNewCatName('');
    setCatError('');
    setCatModalOpen(true);
  };

  const closeCatModal = () => {
    setCatModalOpen(false);
    setNewCatName('');
    setCatError('');
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCatAdding(true);
    setCatError('');
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      setCategories(prev => [...prev, data.data].sort((a, b) => a.name.localeCompare(b.name)));
      setMenuData(prev => ({ ...prev, category: data.data.name }));
      closeCatModal();
    } else {
      setCatError(data.error || 'Could not add category');
    }
    setCatAdding(false);
  };

  const handleAddMenu = async (e) => {
    e.preventDefault();
    setMenuSubmitting(true);
    const res = await fetch('/api/menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...menuData, price: Number(menuData.price) }),
    });
    if (res.ok) {
      setMenuData({ name: '', category: menuData.category, price: '', description: '', isVeg: true, isAvailable: true });
      setMenuSuccess(true);
      setTimeout(() => setMenuSuccess(false), 2500);
      fetchData();
    }
    setMenuSubmitting(false);
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    setTableSubmitting(true);
    const res = await fetch('/api/tables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...tableData, seatingCapacity: Number(tableData.seatingCapacity) }),
    });
    if (res.ok) {
      setTableData({ tableNumber: '', seatingCapacity: '' });
      setTableSuccess(true);
      setTimeout(() => setTableSuccess(false), 2500);
      fetchData();
    }
    setTableSubmitting(false);
  };

  const handleDeleteTable = async (id) => {
    setDeletingId(id);
    await fetch(`/api/tables/${id}`, { method: 'DELETE' });
    fetchData();
    setDeletingId(null);
  };

  const handleDeleteMenu = async (id) => {
    setDeletingId(id);
    await fetch(`/api/menu/${id}`, { method: 'DELETE' });
    fetchData();
    setDeletingId(null);
  };

  const toggleAvailability = async (id, currentStatus) => {
    const res = await fetch(`/api/menu/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !currentStatus }),
    });
    if (res.ok) {
      setItems(prev => prev.map(item => 
        item._id === id ? { ...item, isAvailable: !currentStatus } : item
      ));
    }
  };

  // Group items by category
  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="mgmt-page">
      {/* Header */}
      <div className="mgmt-header">
        <div>
          <p className="mgmt-eyebrow">Admin Panel</p>
          <h1 className="mgmt-title">Restaurant Management</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="mgmt-tabs">
        <button
          className={`mgmt-tab ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          Menu Items
          <span className="mgmt-tab-count">{items.length}</span>
        </button>
        <button
          className={`mgmt-tab ${activeTab === 'tables' ? 'active' : ''}`}
          onClick={() => setActiveTab('tables')}
        >
          Tables
          <span className="mgmt-tab-count">{tables.length}</span>
        </button>
      </div>

      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      ) : (
        <>
          {/* ── MENU TAB ── */}
          {activeTab === 'menu' && (
            <div className="mgmt-content">
              <div className="mgmt-card">
                <h2 className="mgmt-card-title">Add Menu Item</h2>
                <form onSubmit={handleAddMenu} className="mgmt-form">
                  <div className="mgmt-form-row">
                    <div className="mgmt-field">
                      <label className="mgmt-label">Item Name</label>
                      <input
                        className="mgmt-input"
                        type="text"
                        placeholder="e.g. Truffle Fries"
                        required
                        value={menuData.name}
                        onChange={e => setMenuData({ ...menuData, name: e.target.value })}
                      />
                    </div>

                    <div className="mgmt-field">
                      <div className="mgmt-label-row">
                        <label className="mgmt-label">Category</label>
                        <button type="button" className="mgmt-add-cat-btn" onClick={openCatModal}>
                          + Add Category
                        </button>
                      </div>
                      {categories.length === 0 ? (
                        <div className="mgmt-no-cat-hint">
                          No categories yet.{' '}
                          <button type="button" className="mgmt-inline-link" onClick={openCatModal}>
                            Add one first
                          </button>
                        </div>
                      ) : (
                        <select
                          className="mgmt-input mgmt-select"
                          required
                          value={menuData.category}
                          onChange={e => setMenuData({ ...menuData, category: e.target.value })}
                        >
                          <option value="" disabled>Select category</option>
                          {categories.map(c => (
                            <option key={c._id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="mgmt-field mgmt-field--sm">
                      <label className="mgmt-label">Price (₹)</label>
                      <input
                        className="mgmt-input"
                        type="number"
                        placeholder="350"
                        required
                        min="0"
                        value={menuData.price}
                        onChange={e => setMenuData({ ...menuData, price: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="mgmt-field">
                    <label className="mgmt-label">
                      Description <span className="mgmt-optional">(optional)</span>
                    </label>
                    <input
                      className="mgmt-input"
                      type="text"
                      placeholder="Short description of the dish..."
                      value={menuData.description}
                      onChange={e => setMenuData({ ...menuData, description: e.target.value })}
                    />
                  </div>

                  <div className="mgmt-toggles">
                    <label className="mgmt-toggle">
                      <div
                        className={`mgmt-toggle-track ${menuData.isVeg ? 'veg' : ''}`}
                        onClick={() => setMenuData({ ...menuData, isVeg: !menuData.isVeg })}
                      >
                        <div className="mgmt-toggle-thumb" />
                      </div>
                      <span>Vegetarian</span>
                    </label>
                    <label className="mgmt-toggle">
                      <div
                        className={`mgmt-toggle-track ${menuData.isAvailable ? 'avail' : ''}`}
                        onClick={() => setMenuData({ ...menuData, isAvailable: !menuData.isAvailable })}
                      >
                        <div className="mgmt-toggle-thumb" />
                      </div>
                      <span>Available Now</span>
                    </label>
                  </div>

                  <div className="mgmt-form-footer">
                    <button type="submit" className="mgmt-btn-primary" disabled={menuSubmitting || categories.length === 0}>
                      {menuSubmitting ? 'Adding...' : 'Add Item'}
                    </button>
                    {menuSuccess && <span className="mgmt-success">Item added successfully</span>}
                  </div>
                </form>
              </div>

              {/* Menu List */}
              <div className="mgmt-list-section">
                <h2 className="mgmt-list-title">
                  Current Menu
                  <span className="mgmt-count-badge">{items.length} items</span>
                </h2>
                {items.length === 0 ? (
                  <p className="mgmt-empty">No menu items yet. Add your first item above.</p>
                ) : (
                  Object.entries(grouped).map(([category, catItems]) => (
                    <div key={category} className="mgmt-category-group">
                      <p className="mgmt-category-label">{category}</p>
                      <div className="mgmt-table-wrap">
                        <table className="mgmt-table">
                          <thead>
                            <tr>
                              <th>Item</th>
                              <th>Price</th>
                              <th>Type</th>
                              <th>Status</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {catItems.map(item => (
                              <tr key={item._id}>
                                <td>
                                  <span className="mgmt-item-name">{item.name}</span>
                                  {item.description && (
                                    <span className="mgmt-item-desc">{item.description}</span>
                                  )}
                                </td>
                                <td className="mgmt-price">₹{item.price}</td>
                                <td>
                                  <span className={`mgmt-badge ${item.isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
                                    {item.isVeg ? 'Veg' : 'Non-Veg'}
                                  </span>
                                </td>
                                <td>
                                  <div
                                    className={`mgmt-toggle-track ${item.isAvailable ? 'avail' : ''} scale-75 -ml-2`}
                                    onClick={() => toggleAvailability(item._id, item.isAvailable)}
                                  >
                                    <div className="mgmt-toggle-thumb" />
                                  </div>
                                </td>
                                <td>
                                  <button
                                    className="mgmt-btn-delete"
                                    onClick={() => handleDeleteMenu(item._id)}
                                    disabled={deletingId === item._id}
                                  >
                                    {deletingId === item._id ? '...' : 'Remove'}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ── TABLES TAB ── */}
          {activeTab === 'tables' && (
            <div className="mgmt-content">
              <div className="mgmt-card">
                <h2 className="mgmt-card-title">Add Table</h2>
                <form onSubmit={handleAddTable} className="mgmt-form">
                  <div className="mgmt-form-row">
                    <div className="mgmt-field">
                      <label className="mgmt-label">Table Number / ID</label>
                      <input
                        className="mgmt-input"
                        type="text"
                        placeholder="e.g. 1, 2, VIP-1, BAR-3"
                        required
                        value={tableData.tableNumber}
                        onChange={e => setTableData({ ...tableData, tableNumber: e.target.value })}
                      />
                    </div>
                    <div className="mgmt-field mgmt-field--sm">
                      <label className="mgmt-label">Seating Capacity</label>
                      <input
                        className="mgmt-input"
                        type="number"
                        placeholder="e.g. 4"
                        required
                        min="1"
                        value={tableData.seatingCapacity}
                        onChange={e => setTableData({ ...tableData, seatingCapacity: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mgmt-form-footer">
                    <button type="submit" className="mgmt-btn-primary" disabled={tableSubmitting}>
                      {tableSubmitting ? 'Adding...' : 'Add Table'}
                    </button>
                    {tableSuccess && <span className="mgmt-success">Table added successfully</span>}
                  </div>
                </form>
              </div>

              <div className="mgmt-list-section">
                <h2 className="mgmt-list-title">
                  Current Tables
                  <span className="mgmt-count-badge">{tables.length} tables</span>
                </h2>
                {tables.length === 0 ? (
                  <p className="mgmt-empty">No tables yet. Add your first table above.</p>
                ) : (
                  <div className="mgmt-table-wrap">
                    <table className="mgmt-table">
                      <thead>
                        <tr>
                          <th>Table No.</th>
                          <th>Seating Capacity</th>
                          <th>QR Link</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {tables.map(t => (
                          <tr key={t._id}>
                            <td className="mgmt-table-num">{t.tableNumber}</td>
                            <td>{t.seatingCapacity} seats</td>
                            <td>
                              <span className="mgmt-qr-link">/menu?table={t.tableNumber}</span>
                            </td>
                            <td>
                              <button
                                className="mgmt-btn-delete"
                                onClick={() => handleDeleteTable(t._id)}
                                disabled={deletingId === t._id}
                              >
                                {deletingId === t._id ? '...' : 'Remove'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── ADD CATEGORY MODAL ── */}
      {catModalOpen && (
        <div className="mgmt-modal-overlay" onClick={closeCatModal}>
          <div className="mgmt-modal" onClick={e => e.stopPropagation()}>
            <div className="mgmt-modal-header">
              <h3 className="mgmt-modal-title">Add Category</h3>
              <button className="mgmt-modal-close" onClick={closeCatModal} aria-label="Close">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="mgmt-modal-form">
              <div className="mgmt-field">
                <label className="mgmt-label">Category Name</label>
                <input
                  ref={catInputRef}
                  className="mgmt-input"
                  type="text"
                  placeholder="e.g. Starters, Cocktails, Desserts"
                  required
                  value={newCatName}
                  onChange={e => { setNewCatName(e.target.value); setCatError(''); }}
                />
                {catError && <span className="mgmt-field-error">{catError}</span>}
              </div>
              <div className="mgmt-modal-footer">
                <button type="button" className="mgmt-btn-ghost" onClick={closeCatModal}>
                  Cancel
                </button>
                <button type="submit" className="mgmt-btn-primary" disabled={catAdding || !newCatName.trim()}>
                  {catAdding ? 'Adding...' : 'Add Category'}
                </button>
              </div>
            </form>

            {/* Existing categories list in modal */}
            {categories.length > 0 && (
              <div className="mgmt-modal-existing">
                <p className="mgmt-modal-existing-label">Existing categories</p>
                <div className="mgmt-cat-chips">
                  {categories.map(c => (
                    <span key={c._id} className="mgmt-cat-chip">{c.name}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
