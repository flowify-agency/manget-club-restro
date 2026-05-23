'use client';

import { useState, useEffect } from 'react';
import { 
  Package, 
  AlertTriangle, 
  History, 
  Plus, 
  Minus, 
  Trash2, 
  Check, 
  Search, 
  Filter, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Layers
} from 'lucide-react';
import './raw-items.css';
import CustomDropdown from '../menu/CustomDropdown';

export default function RawItemsPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  
  // Data
  const [rawItems, setRawItems] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    currentStock: '',
    unit: 'kg',
    minimumStock: '',
    unitCost: ''
  });
  
  // Inline adjustment state
  const [adjustingItemId, setAdjustingItemId] = useState(null);
  const [adjustmentQty, setAdjustmentQty] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('in'); // 'in' or 'waste'

  // UI state feedback
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: '', type: '', show: false });
  const [deletingId, setDeletingId] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, show: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const unitOptions = [
    { value: 'kg', label: 'kg' },
    { value: 'gram', label: 'g' },
    { value: 'litre', label: 'l' },
    { value: 'ml', label: 'ml' },
    { value: 'piece', label: 'piece' },
    { value: 'bottle', label: 'bottle' },
    { value: 'packet', label: 'packet' }
  ];
  
  const categories = [
    'Dairy',
    'Poultry & Meat',
    'Seafood',
    'Vegetables & Fruits',
    'Grains & Dry Goods',
    'Beverages & Alcohol',
    'Spices & Oils',
    'Bakery & Dessert',
    'Other'
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [itemsRes, movementsRes] = await Promise.all([
        fetch('/api/raw-items').then(r => r.json()),
        fetch('/api/raw-items/movements').then(r => r.json())
      ]);

      if (itemsRes.success) {
        setRawItems(itemsRes.data);
      }
      if (movementsRes.success) {
        setMovements(movementsRes.data);
      }
    } catch (error) {
      console.error('Error fetching inventory data:', error);
      showToast('Failed to connect to core database modules.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRawItem = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);

    // Check if ingredient name already exists
    const duplicate = rawItems.find(
      item => item.name.toLowerCase() === formData.name.trim().toLowerCase()
    );
    if (duplicate) {
      showToast('An ingredient with this exact name already exists.', 'error');
      setFormSubmitting(false);
      return;
    }

    try {
      let finalStock = Number(formData.currentStock) || 0;
      let finalMinStock = Number(formData.minimumStock) || 0;
      let finalUnit = formData.unit;
      let finalUnitCost = Number(formData.unitCost) || 0;

      if (formData.unit === 'kg') {
        finalUnit = 'gram';
        finalStock = finalStock * 1000;
        finalMinStock = finalMinStock * 1000;
        finalUnitCost = finalUnitCost / 1000;
      } else if (formData.unit === 'litre') {
        finalUnit = 'ml';
        finalStock = finalStock * 1000;
        finalMinStock = finalMinStock * 1000;
        finalUnitCost = finalUnitCost / 1000;
      }

      const payload = {
        name: formData.name.trim(),
        category: formData.category,
        currentStock: finalStock,
        unit: finalUnit,
        minimumStock: finalMinStock,
        unitCost: finalUnitCost
      };

      const res = await fetch('/api/raw-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to register ingredient');

      // Optimistic update
      setRawItems(prev => [...prev, data.data].sort((a, b) => a.name.localeCompare(b.name)));
      
      // If initial stock was provided, create an automatic movement log
      if (payload.currentStock > 0) {
        await fetch('/api/raw-items/movements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawItemId: data.data._id,
            quantity: payload.currentStock,
            type: 'in',
            reason: 'Initial stock register'
          })
        });
        // Re-fetch movements
        const movementsRes = await fetch('/api/raw-items/movements').then(r => r.json());
        if (movementsRes.success) setMovements(movementsRes.data);
      }

      setFormData({
        name: '',
        category: '',
        currentStock: '',
        unit: 'kg',
        minimumStock: '',
        unitCost: ''
      });
      showToast('Ingredient successfully registered in system HQ.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Server error creating raw item.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleQuickAdjustmentSubmit = async (e) => {
    e.preventDefault();
    if (!adjustingItemId || !adjustmentQty || Number(adjustmentQty) <= 0) return;

    setActionSubmitting(true);
    
    try {
      const quantity = Number(adjustmentQty);
      const isAddition = adjustmentType === 'in';
      const actualQty = isAddition ? quantity : -quantity;
      const calculatedType = isAddition ? 'in' : 'waste';
      const defaultReason = isAddition ? 'Restock / Purchase delivery' : 'Kitchen wastage logging';
      const reason = adjustmentReason.trim() || defaultReason;

      const res = await fetch('/api/raw-items/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawItemId: adjustingItemId,
          quantity: actualQty,
          type: calculatedType,
          reason
        })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to submit movement log');

      // Update local state stock levels
      setRawItems(prev => prev.map(item => 
        item._id === adjustingItemId ? { ...item, currentStock: data.data.currentStock } : item
      ));

      // Fetch updated logs
      const movementsRes = await fetch('/api/raw-items/movements').then(r => r.json());
      if (movementsRes.success) setMovements(movementsRes.data);

      setAdjustingItemId(null);
      setAdjustmentQty('');
      setAdjustmentReason('');
      showToast('Stock successfully adjusted in real-time database.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to adjust stock level.', 'error');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleDeleteRawItem = async (id) => {
    const originalItems = [...rawItems];
    setDeletingId(id);

    try {
      const res = await fetch(`/api/raw-items/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to delete ingredient');

      // Apply update
      setRawItems(prev => prev.filter(item => item._id !== id));
      showToast('Ingredient deleted successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Could not delete ingredient.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // Filtered ingredients
  const filteredItems = rawItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = rawItems.filter(
    item => item.currentStock <= item.minimumStock
  ).length;

  const formatUnitDisplay = (unit) => {
    if (unit === 'gram') return 'g';
    if (unit === 'litre') return 'l';
    return unit;
  };

  return (
    <div className="raw-mgmt-page">
      {/* Redesigned Premium Header */}
      <div className="raw-header">
        <div>
          <p className="raw-eyebrow">HQ QUANTIFIED LOGISTICS</p>
          <h1 className="raw-title">Inventory Control</h1>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="raw-stats">
        <div className="raw-stat-card glow-green">
          <div className="raw-stat-header">
            <div className="raw-stat-icon-wrap bg-green">
              <Package size={18} className="text-emerald-400" />
            </div>
            <p className="raw-stat-label">Total Ingredients</p>
          </div>
          <p className="raw-stat-value">{rawItems.length}</p>
          <p className="raw-stat-desc">Across {new Set(rawItems.map(i => i.category)).size} categories</p>
        </div>

        <div className={`raw-stat-card ${lowStockCount > 0 ? 'glow-amber pulse-alert' : 'glow-zinc'}`}>
          <div className="raw-stat-header">
            <div className="raw-stat-icon-wrap bg-amber">
              <AlertTriangle size={18} className={lowStockCount > 0 ? 'text-amber-500' : 'text-zinc-500'} />
            </div>
            <p className="raw-stat-label">Low Stock Alerts</p>
          </div>
          <p className="raw-stat-value">{lowStockCount}</p>
          <p className="raw-stat-desc">
            {lowStockCount > 0 ? 'Urgent attention required' : 'All ingredient levels optimal'}
          </p>
        </div>

        <div className="raw-stat-card glow-cyan">
          <div className="raw-stat-header">
            <div className="raw-stat-icon-wrap bg-cyan">
              <Activity size={18} className="text-cyan-400" />
            </div>
            <p className="raw-stat-label">Logs (Last 100)</p>
          </div>
          <p className="raw-stat-value">{movements.length}</p>
          <p className="raw-stat-desc">Audit movements saved</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="raw-tabs">
        <button
          className={`raw-tab ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          <Layers size={14} />
          <span>Active Stock</span>
          <span className="raw-tab-badge">{filteredItems.length}</span>
        </button>
        <button
          className={`raw-tab ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('logs');
            setAdjustingItemId(null);
          }}
        >
          <History size={14} />
          <span>Movement Logs</span>
          <span className="raw-tab-badge">{movements.length}</span>
        </button>
      </div>

      {/* Display messages */}
      {toast.message && (
        <div 
          className={`raw-toast toast-${toast.type} ${toast.show ? 'toast-show' : 'toast-hide'}`}
          onAnimationEnd={() => {
            if (!toast.show) {
              setToast({ message: '', type: '', show: false });
            }
          }}
        >
          {toast.message}
        </div>
      )}

      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      ) : (
        <>
          {/* INVENTORY TAB */}
          {activeTab === 'inventory' && (
            <div className="raw-layout-grid">
              
              {/* Left Form Box */}
              <div className="raw-glow-panel max-w-none">
                <h2 className="raw-panel-title">Register Ingredient</h2>
                <form onSubmit={handleAddRawItem} className="raw-form">
                  
                  <div className="raw-field">
                    <label className="raw-label">Ingredient Name</label>
                    <input
                      className="raw-input"
                      type="text"
                      placeholder="e.g. Fresh Chicken Breast"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="raw-form-grid">
                    <div className="raw-field">
                      <label className="raw-label">Category</label>
                      <CustomDropdown
                        options={categories.map(c => ({ value: c, label: c }))}
                        value={formData.category}
                        onChange={val => setFormData({ ...formData, category: val })}
                        placeholder="Select category"
                        required
                        name="category"
                      />
                    </div>

                    <div className="raw-field">
                      <label className="raw-label">Unit of Measure</label>
                      <CustomDropdown
                        options={unitOptions}
                        value={formData.unit}
                        onChange={val => setFormData({ ...formData, unit: val })}
                        placeholder="Select unit"
                        required
                        name="unit"
                      />
                    </div>
                  </div>

                  <div className="raw-form-grid">
                    <div className="raw-field">
                      <label className="raw-label">Initial Stock</label>
                      <input
                        className="raw-input"
                        type="number"
                        step="0.01"
                        placeholder="e.g. 10"
                        value={formData.currentStock}
                        onChange={e => setFormData({ ...formData, currentStock: e.target.value })}
                      />
                    </div>

                    <div className="raw-field">
                      <label className="raw-label">Min Alert Stock</label>
                      <input
                        className="raw-input"
                        type="number"
                        step="0.01"
                        placeholder="e.g. 2"
                        required
                        value={formData.minimumStock}
                        onChange={e => setFormData({ ...formData, minimumStock: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="raw-field">
                    <label className="raw-label">
                      Estimated Cost per Unit (₹) <span className="raw-optional">(optional)</span>
                    </label>
                    <input
                      className="raw-input"
                      type="number"
                      placeholder="e.g. 350"
                      value={formData.unitCost}
                      onChange={e => setFormData({ ...formData, unitCost: e.target.value })}
                    />
                  </div>

                  <div className="raw-form-footer">
                    <button 
                      type="submit" 
                      className="raw-btn-primary" 
                      disabled={formSubmitting}
                    >
                      {formSubmitting ? 'Registering...' : 'Add to Inventory'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Inventory Table */}
              <div className="raw-inventory-wrap">
                
                {/* Search & Filters */}
                <div className="raw-filters">
                  <div className="raw-search-wrap">
                    <Search size={14} className="text-zinc-500" />
                    <input
                      type="text"
                      className="raw-search-input"
                      placeholder="Search ingredients..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div className="raw-category-wrap">
                    <Filter size={14} className="text-zinc-500" />
                    <CustomDropdown
                      options={[
                        { value: 'all', label: 'All Categories' },
                        ...categories.map(c => ({ value: c, label: c }))
                      ]}
                      value={selectedCategory}
                      onChange={val => setSelectedCategory(val)}
                      placeholder="All Categories"
                    />
                  </div>
                </div>

                <div className="raw-table-panel">
                  {filteredItems.length === 0 ? (
                    <div className="raw-empty">No ingredients match your query. Add your first ingredient on the left.</div>
                  ) : (
                    <div className="raw-table-scroll">
                      <table className="raw-table">
                        <thead>
                          <tr>
                            <th>Ingredient</th>
                            <th>Category</th>
                            <th>Current Stock</th>
                            <th>Status</th>
                            <th>Quick Actions</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredItems.map(item => {
                            const isLow = item.currentStock <= item.minimumStock;
                            const isOut = item.currentStock <= 0;
                            return (
                              <tr key={item._id} className={isLow ? 'row-low-stock' : ''}>
                                <td>
                                  <span className="raw-item-name">{item.name}</span>
                                  <span className="raw-item-cost">₹{item.unitCost || 0} / {formatUnitDisplay(item.unit)}</span>
                                </td>
                                <td>
                                  <span className="raw-item-category">{item.category}</span>
                                </td>
                                <td>
                                  <span className={`raw-item-stock ${isLow ? 'text-amber-400 font-bold' : ''}`}>
                                    {item.currentStock.toFixed(2)} <span className="text-[10px] text-zinc-500 font-medium">{formatUnitDisplay(item.unit)}</span>
                                  </span>
                                </td>
                                <td>
                                  {isOut ? (
                                    <span className="raw-badge badge-out">Out of stock</span>
                                  ) : isLow ? (
                                    <span className="raw-badge badge-low">Low stock</span>
                                  ) : (
                                    <span className="raw-badge badge-ok">Optimal</span>
                                  )}
                                </td>
                                <td>
                                  <div className="flex gap-2">
                                    <button 
                                      className="raw-quick-btn restock-btn flex items-center gap-1"
                                      onClick={() => {
                                        setAdjustingItemId(item._id);
                                        setAdjustmentType('in');
                                      }}
                                    >
                                      <Plus size={10} /> Restock
                                    </button>
                                    <button 
                                      className="raw-quick-btn waste-btn flex items-center gap-1"
                                      onClick={() => {
                                        setAdjustingItemId(item._id);
                                        setAdjustmentType('waste');
                                      }}
                                    >
                                      <Minus size={10} /> Waste
                                    </button>
                                  </div>
                                </td>
                                <td>
                                  <button
                                    className="raw-btn-delete"
                                    onClick={() => handleDeleteRawItem(item._id)}
                                    disabled={deletingId === item._id}
                                    title="Delete Ingredient"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === 'logs' && (
            <div className="raw-logs-panel">
              <div className="raw-logs-header">
                <h2 className="raw-panel-title">System Stock Audit Logs</h2>
                <span className="raw-count-label">{movements.length} LOGS FILED</span>
              </div>

              {movements.length === 0 ? (
                <div className="raw-empty-logs">No stock adjustments or order fulfillments recorded yet.</div>
              ) : (
                <div className="raw-logs-scroll">
                  <table className="raw-table">
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>Ingredient</th>
                        <th>Delta Adjustment</th>
                        <th>Adjustment Type</th>
                        <th>Fulfillment Details / Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {movements.map(m => {
                        const isAdd = m.type === 'in';
                        const isWaste = m.type === 'waste';
                        const isOut = m.type === 'out';
                        const rawItemName = m.rawItemId ? m.rawItemId.name : 'Unknown Ingredient';
                        const rawItemUnit = m.rawItemId ? formatUnitDisplay(m.rawItemId.unit) : '';
                        
                        return (
                          <tr key={m._id} className="hover:bg-white/2 transition-colors">
                            <td className="text-zinc-500 font-mono text-[10px]">
                              {new Date(m.createdAt).toLocaleDateString()} {new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </td>
                            <td className="font-bold text-white text-xs">
                              {rawItemName}
                            </td>
                            <td>
                              <span className={`inline-flex items-center gap-1 text-xs font-bold ${
                                isAdd ? 'text-emerald-400' : isWaste ? 'text-rose-500' : 'text-amber-500'
                              }`}>
                                {isAdd ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                {isAdd ? '+' : ''}{m.quantity.toFixed(2)} <span className="text-[9px] text-zinc-500 font-medium">{rawItemUnit}</span>
                              </span>
                            </td>
                            <td>
                              <span className={`raw-badge text-[8px] tracking-wider uppercase font-black ${
                                isAdd ? 'badge-ok' : isWaste ? 'badge-out' : 'badge-low'
                              }`}>
                                {m.type}
                              </span>
                            </td>
                            <td className="text-zinc-400 text-xs font-medium">
                              {m.reason}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* QUICK STOCK ADJUSTMENT DIALOG (MODAL OVERLAY) */}
      {adjustingItemId && (
        <div className="raw-modal-overlay" onClick={() => setAdjustingItemId(null)}>
          <div className="raw-modal" onClick={e => e.stopPropagation()}>
            <div className="raw-modal-header">
              <h3 className="raw-modal-title">
                {adjustmentType === 'in' ? 'Ingredient Restock' : 'Ingredient Wastage'} Log
              </h3>
              <button className="raw-modal-close" onClick={() => setAdjustingItemId(null)}>✕</button>
            </div>

            <form onSubmit={handleQuickAdjustmentSubmit} className="raw-form">
              <div className="raw-field">
                <label className="raw-label">
                  Ingredient Name
                </label>
                <input
                  className="raw-input opacity-70"
                  type="text"
                  readOnly
                  value={rawItems.find(item => item._id === adjustingItemId)?.name || ''}
                />
              </div>

              <div className="raw-field">
                <label className="raw-label">
                  Quantity ({formatUnitDisplay(rawItems.find(item => item._id === adjustingItemId)?.unit)})
                </label>
                <input
                  className="raw-input"
                  type="number"
                  step="0.01"
                  placeholder="e.g. 5"
                  required
                  autoFocus
                  value={adjustmentQty}
                  onChange={e => setAdjustmentQty(e.target.value)}
                />
              </div>

              <div className="raw-field">
                <label className="raw-label">
                  Reason for Adjustment
                </label>
                <input
                  className="raw-input"
                  type="text"
                  placeholder={adjustmentType === 'in' ? 'e.g. Restock delivery from supplier' : 'e.g. Spoilage / Spill in kitchen'}
                  value={adjustmentReason}
                  onChange={e => setAdjustmentReason(e.target.value)}
                />
              </div>

              <div className="raw-modal-footer">
                <button type="button" className="raw-btn-ghost" onClick={() => setAdjustingItemId(null)}>
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`raw-btn-primary ${adjustmentType === 'waste' ? 'btn-red' : ''}`}
                  disabled={actionSubmitting || !adjustmentQty}
                >
                  {actionSubmitting ? 'Logging...' : 'Confirm Logging'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
