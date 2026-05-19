'use client';

import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { 
  Plus, 
  Trash2, 
  Check, 
  Layers, 
  Utensils, 
  Sparkles, 
  Info, 
  ClipboardList, 
  MapPin, 
  ToggleLeft, 
  ToggleRight,
  Eye,
  EyeOff
} from 'lucide-react';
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
  const [qrCodes, setQrCodes] = useState({});
  const [selectedQrTable, setSelectedQrTable] = useState(null);

  // Generate QR codes for all tables using base url
  useEffect(() => {
    const generateQRs = async () => {
      const baseUrl = window.location.origin;
      const codes = {};
      for (const t of tables) {
        try {
          const url = `${baseUrl}/Order/in/m/${t.tableNumber}`;
          const qrDataUrl = await QRCode.toDataURL(url, {
            margin: 1,
            width: 300,
            color: {
              dark: '#000000',
              light: '#ffffff'
            }
          });
          codes[t.tableNumber] = qrDataUrl;
        } catch (err) {
          console.error(err);
        }
      }
      setQrCodes(codes);
    };

    if (tables.length > 0) {
      generateQRs();
    }
  }, [tables]);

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
    try {
      const [tablesRes, menuRes, catsRes] = await Promise.all([
        fetch('/api/tables').then(r => r.json()),
        fetch('/api/menu?all=true').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
      ]);
      if (tablesRes.success) setTables(tablesRes.data);
      if (menuRes.success) setItems(menuRes.data);
      if (catsRes.success) {
        setCategories(catsRes.data);
        // Pre-select first category in dropdown if available
        if (catsRes.data.length > 0 && !menuData.category) {
          setMenuData(prev => ({ ...prev, category: catsRes.data[0].name }));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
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
    const trimmedName = newCatName.trim();
    if (!trimmedName) return;

    setCatAdding(true);
    setCatError('');

    const tempId = 'temp_cat_' + Date.now();
    const tempCat = { _id: tempId, name: trimmedName };
    const originalCategories = [...categories];

    // Instantly update UI and close modal
    setCategories(prev => [...prev, tempCat].sort((a, b) => a.name.localeCompare(b.name)));
    setMenuData(prev => ({ ...prev, category: trimmedName }));
    closeCatModal();

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmedName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add category');
      
      // Update with the real database category data (and id)
      setCategories(prev => prev.map(cat => cat._id === tempId ? data.data : cat));
    } catch (err) {
      console.error('Failed to add category, rolling back:', err);
      setCategories(originalCategories);
      alert('Could not add category: ' + err.message);
    } finally {
      setCatAdding(false);
    }
  };

  const handleAddMenu = async (e) => {
    e.preventDefault();
    setMenuSubmitting(true);

    const tempId = 'temp_menu_' + Date.now();
    const newItem = {
      _id: tempId,
      name: menuData.name,
      category: menuData.category,
      price: Number(menuData.price),
      description: menuData.description,
      isVeg: menuData.isVeg,
      isAvailable: menuData.isAvailable
    };

    const originalItems = [...items];

    // Instantly update UI
    setItems(prev => [...prev, newItem]);
    
    // Save current form values for potential rollback
    const savedMenuData = { ...menuData };
    
    // Clear inputs and show success instantly
    setMenuData({ name: '', category: menuData.category, price: '', description: '', isVeg: true, isAvailable: true });
    setMenuSuccess(true);
    setTimeout(() => setMenuSuccess(false), 2500);

    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...savedMenuData, price: Number(savedMenuData.price) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add menu item');
      
      // Replace temporary item with real database item
      setItems(prev => prev.map(item => item._id === tempId ? data.data : item));
    } catch (err) {
      console.error('Failed to add menu item, rolling back:', err);
      setItems(originalItems);
      setMenuData(savedMenuData); // restore inputs
      alert('Could not add menu item: ' + err.message);
    } finally {
      setMenuSubmitting(false);
    }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    setTableSubmitting(true);

    const tempId = 'temp_table_' + Date.now();
    const newTable = {
      _id: tempId,
      tableNumber: tableData.tableNumber,
      seatingCapacity: Number(tableData.seatingCapacity)
    };

    const originalTables = [...tables];

    // Instantly update UI
    setTables(prev => [...prev, newTable]);
    
    // Save current form values for potential rollback
    const savedTableData = { ...tableData };

    // Clear form inputs and show success instantly
    setTableData({ tableNumber: '', seatingCapacity: '' });
    setTableSuccess(true);
    setTimeout(() => setTableSuccess(false), 2500);

    try {
      const res = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...savedTableData, seatingCapacity: Number(savedTableData.seatingCapacity) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add table');

      setTables(prev => prev.map(t => t._id === tempId ? data.data : t));
    } catch (err) {
      console.error('Failed to add table, rolling back:', err);
      setTables(originalTables);
      setTableData(savedTableData);
      alert('Could not add table: ' + err.message);
    } finally {
      setTableSubmitting(false);
    }
  };

  const handleDeleteTable = async (id) => {
    const originalTables = [...tables];
    setDeletingId(id);

    // Instantly remove table from UI
    setTables(prev => prev.filter(t => t._id !== id));

    try {
      const res = await fetch(`/api/tables/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete table');
    } catch (err) {
      console.error('Failed to delete table, rolling back:', err);
      setTables(originalTables);
      alert('Could not remove table. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteMenu = async (id) => {
    const originalItems = [...items];
    setDeletingId(id);

    // Instantly remove item from UI
    setItems(prev => prev.filter(item => item._id !== id));

    try {
      const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete menu item');
    } catch (err) {
      console.error('Failed to delete menu item, rolling back:', err);
      setItems(originalItems);
      alert('Could not remove menu item. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleAvailability = async (id, currentStatus) => {
    // 1. Instantly update UI state optimistically!
    setItems(prev => prev.map(item => 
      item._id === id ? { ...item, isAvailable: !currentStatus } : item
    ));

    try {
      // 2. Fire the network update in the background
      const res = await fetch(`/api/menu/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !currentStatus }),
      });
      
      if (!res.ok) {
        throw new Error('Server rejected the update');
      }
    } catch (err) {
      console.error('Optimistic toggle failed, rolling back:', err);
      // 3. Rollback state to currentStatus if the network request fails
      setItems(prev => prev.map(item => 
        item._id === id ? { ...item, isAvailable: currentStatus } : item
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
          {/* <p className="mgmt-eyebrow">Realtime Control</p> */}
          <h1 className="mgmt-title">Menu & Seating</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="mgmt-tabs">
        <button
          className={`mgmt-tab ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          <Utensils size={14} />
          <span>Menu Items</span>
          <span className="mgmt-tab-count">{items.length}</span>
        </button>
        <button
          className={`mgmt-tab ${activeTab === 'tables' ? 'active' : ''}`}
          onClick={() => setActiveTab('tables')}
        >
          <Layers size={14} />
          <span>Tables</span>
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
              {/* Left Sidebar: Form */}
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
                          <Plus size={10} className="inline mr-1" /> Category
                        </button>
                      </div>
                      {categories.length === 0 ? (
                        <div className="mgmt-no-cat-hint flex items-center mt-1">
                          <Info size={12} className="mr-1.5 shrink-0" />
                          <button type="button" className="mgmt-inline-link" onClick={openCatModal}>
                            Create first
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

                    <div className="mgmt-field">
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
                      <span>Vegetarian</span>
                      <div
                        className={`mgmt-toggle-track ${menuData.isVeg ? 'veg' : ''}`}
                        onClick={() => setMenuData({ ...menuData, isVeg: !menuData.isVeg })}
                      >
                        <div className="mgmt-toggle-thumb" />
                      </div>
                    </label>
                    
                    <label className="mgmt-toggle">
                      <span>Available Now</span>
                      <div
                        className={`mgmt-toggle-track ${menuData.isAvailable ? 'avail' : ''}`}
                        onClick={() => setMenuData({ ...menuData, isAvailable: !menuData.isAvailable })}
                      >
                        <div className="mgmt-toggle-thumb" />
                      </div>
                    </label>
                  </div>

                  <div className="mgmt-form-footer">
                    <button type="submit" className="mgmt-btn-primary" disabled={menuSubmitting || categories.length === 0}>
                      {menuSubmitting ? 'Adding...' : 'Add Item'}
                    </button>
                  </div>
                  
                  {menuSuccess && (
                    <span className="mgmt-success text-center mt-2 flex items-center justify-center gap-1.5">
                      <Check size={12} className="animate-bounce" /> Item added successfully
                    </span>
                  )}
                </form>
              </div>

              {/* Right List Panel */}
              <div className="mgmt-list-section">
                <h2 className="mgmt-list-title">
                  Current Menu
                  <span className="mgmt-count-badge">{items.length} items</span>
                </h2>
                {items.length === 0 ? (
                  <p className="mgmt-empty">No menu items yet. Add your first item on the left.</p>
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
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`mgmt-toggle-track ${item.isAvailable ? 'avail' : ''} scale-90`}
                                      onClick={() => toggleAvailability(item._id, item.isAvailable)}
                                    >
                                      <div className="mgmt-toggle-thumb" />
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${item.isAvailable ? 'text-emerald-400' : 'text-zinc-600'}`}>
                                      {item.isAvailable ? 'Active' : 'Hidden'}
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <button
                                    className="mgmt-btn-delete flex items-center justify-center gap-1.5"
                                    onClick={() => handleDeleteMenu(item._id)}
                                    disabled={deletingId === item._id}
                                  >
                                    <Trash2 size={11} />
                                    <span>{deletingId === item._id ? '...' : 'Remove'}</span>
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
              {/* Left Sidebar: Form */}
              <div className="mgmt-card">
                <h2 className="mgmt-card-title">Add Table</h2>
                <form onSubmit={handleAddTable} className="mgmt-form">
                  <div className="mgmt-form-row">
                    <div className="mgmt-field">
                      <label className="mgmt-label">Table Number / ID</label>
                      <input
                        className="mgmt-input"
                        type="text"
                        placeholder="1, 2, 3..."
                        required
                        value={tableData.tableNumber}
                        onChange={e => setTableData({ ...tableData, tableNumber: e.target.value })}
                      />
                    </div>
                    <div className="mgmt-field">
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
                  </div>

                  {tableSuccess && (
                    <span className="mgmt-success text-center mt-2 flex items-center justify-center gap-1.5">
                      <Check size={12} className="animate-bounce" /> Table added successfully
                    </span>
                  )}
                </form>
              </div>

              {/* Right List Panel */}
              <div className="mgmt-list-section">
                <h2 className="mgmt-list-title">
                  Current Tables
                  <span className="mgmt-count-badge">{tables.length} tables</span>
                </h2>
                {tables.length === 0 ? (
                  <p className="mgmt-empty">No tables yet. Add your first table on the left.</p>
                ) : (
                  <div className="mgmt-tables-grid">
                    {tables.map(t => (
                      <div key={t._id} className="mgmt-table-card">
                        <div className="mgmt-table-card-header">
                          <span className="mgmt-table-card-title">Table {t.tableNumber}</span>
                          <span className="mgmt-table-card-seats">{t.seatingCapacity} Seats</span>
                        </div>

                        <div className="mgmt-table-card-qr">
                          {qrCodes[t.tableNumber] ? (
                            <img 
                              src={qrCodes[t.tableNumber]} 
                              alt={`QR Table ${t.tableNumber}`}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="w-6 h-6 border-2 border-t-transparent border-emerald-500 rounded-full animate-spin"></div>
                            </div>
                          )}
                        </div>

                        <div className="mgmt-table-card-url">
                          Order/in/m/{t.tableNumber}
                        </div>

                        <div className="mgmt-table-card-actions">
                          <button 
                            type="button" 
                            className="mgmt-btn-ghost flex items-center justify-center gap-1.5 py-2 text-xs"
                            onClick={() => setSelectedQrTable(t)}
                          >
                            <span>Print</span>
                          </button>
                          
                          <button
                            className="mgmt-btn-delete flex items-center justify-center gap-1.5 py-2 text-xs"
                            onClick={() => handleDeleteTable(t._id)}
                            disabled={deletingId === t._id}
                          >
                            <Trash2 size={11} />
                            <span>{deletingId === t._id ? '...' : 'Remove'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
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
                  {catAdding ? 'Adding...' : 'Add'}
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

      {/* ── PRINTABLE QR MODAL ── */}
      {selectedQrTable && (
        <div className="mgmt-modal-overlay" onClick={() => setSelectedQrTable(null)}>
          <div className="mgmt-modal max-w-sm text-center items-center p-6 gap-6" onClick={e => e.stopPropagation()}>
            <div className="mgmt-modal-header w-full">
              <h3 className="mgmt-modal-title">Table QR Code</h3>
              <button className="mgmt-modal-close" onClick={() => setSelectedQrTable(null)} aria-label="Close">
                ✕
              </button>
            </div>

            {/* Printable Area Wrapper */}
            <div id="table-qr-print-card" className="bg-white text-black p-8 rounded-2xl flex flex-col items-center gap-4 w-full shadow-2xl border border-zinc-100">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">
                Magnet Club & Restro
              </p>
              <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-900 -mt-1">
                Table {selectedQrTable.tableNumber}
              </h2>
              
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 mt-2">
                {qrCodes[selectedQrTable.tableNumber] ? (
                  <img 
                    src={qrCodes[selectedQrTable.tableNumber]} 
                    alt={`QR Code Table ${selectedQrTable.tableNumber}`} 
                    className="w-48 h-48 block"
                  />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-xs text-zinc-400 font-bold">
                    Generating...
                  </div>
                )}
              </div>

              <div className="text-center mt-2">
                <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                  Scan To Order
                </p>
                <p className="text-[8px] font-bold text-zinc-400 mt-2 font-mono uppercase tracking-tight">
                  Order/in/m/{selectedQrTable.tableNumber}
                </p>
              </div>
            </div>

            <div className="flex gap-3 w-full mt-2">
              <button 
                type="button" 
                className="mgmt-btn-ghost flex-1" 
                onClick={() => setSelectedQrTable(null)}
              >
                Close
              </button>
              <button 
                type="button" 
                className="mgmt-btn-primary flex-1 flex items-center justify-center gap-2"
                onClick={() => {
                  const printWindow = window.open("", "_blank");
                  printWindow.document.write(`
                    <html>
                      <head>
                        <title>Print QR - Table \${selectedQrTable.tableNumber}</title>
                        <style>
                          body {
                            margin: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            height: 100vh;
                            font-family: system-ui, -apple-system, sans-serif;
                            background: #ffffff;
                          }
                          .card {
                            text-align: center;
                            padding: 40px;
                            border: 3px solid #000;
                            border-radius: 24px;
                            width: 320px;
                          }
                          h2 { font-size: 32px; font-weight: 900; margin: 8px 0 24px 0; text-transform: uppercase; }
                          p.title { font-size: 12px; font-weight: 800; letter-spacing: 3px; text-transform: uppercase; margin: 0; color: #555; }
                          img { width: 240px; height: 240px; margin: 12px auto; display: block; }
                          .tag { font-size: 14px; font-weight: 800; background: #000; color: #fff; padding: 6px 16px; border-radius: 20px; display: inline-block; text-transform: uppercase; }
                          .link { font-size: 10px; font-weight: 700; color: #777; margin-top: 12px; }
                        </style>
                      </head>
                      <body onload="window.print(); window.close();">
                        <div class="card">
                          <p class="title">Magnet Club & Restro</p>
                          <h2>Table \${selectedQrTable.tableNumber}</h2>
                          <img src="\${qrCodes[selectedQrTable.tableNumber]}" />
                          <div class="tag">Scan To Order</div>
                          <div class="link">Order/in/m/\${selectedQrTable.tableNumber}</div>
                        </div>
                      </body>
                    </html>
                  `);
                  printWindow.document.close();
                }}
              >
                <span>Print QR</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
