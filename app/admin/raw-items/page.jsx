'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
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
  Layers,
  X,
  Edit2
} from 'lucide-react';
import './raw-items.css';
import CustomDropdown from '../menu/CustomDropdown';

export default function RawItemsPage() {
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'logs'
  const [subTab, setSubTab] = useState('all'); // inventory: 'all', 'low', 'out' | logs: 'all', 'in', 'waste'
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const categoriesRef = useRef(null);
  
  // Data
  const [rawItems, setRawItems] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Register Form states
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    currentStock: '',
    unit: 'kg',
    minimumStock: '',
    unitCost: ''
  });
  
  // Edit Form states
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editMinStock, setEditMinStock] = useState('');
  const [editUnitCost, setEditUnitCost] = useState('');
  const [editUnit, setEditUnit] = useState('');

  // Inline adjustment state
  const [adjustmentQty, setAdjustmentQty] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('in'); // 'in' or 'waste'

  // UI state feedback
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: '', type: '', show: false });
  const [deletingId, setDeletingId] = useState(null);

  // Sorting & Row Selection States
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  // Transition cache for smooth sliding panels
  const [cachedSelectedItem, setCachedSelectedItem] = useState(null);

  // Visual Redesign Toggles
  const [isRegistering, setIsRegistering] = useState(false);
  const [customAddQty, setCustomAddQty] = useState('');
  const [customSubQty, setCustomSubQty] = useState('');

  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Auto-close registration panel and reset hover coordinates if an item is selected
  useEffect(() => {
    setHoveredPoint(null);
    if (selectedItemId) {
      setIsRegistering(false);
    }
  }, [selectedItemId]);

  const handleTrendMouseMove = (e, coordPoints, chartData) => {
    if (!coordPoints || coordPoints.length === 0) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const svgX = (mouseX / rect.width) * 500;
    
    let closestIndex = 0;
    let minDiff = Infinity;
    
    coordPoints.forEach((pt, i) => {
      const diff = Math.abs(pt.x - svgX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    });
    
    setHoveredPoint({
      index: closestIndex,
      x: coordPoints[closestIndex].x,
      y: coordPoints[closestIndex].y,
      val: chartData[closestIndex].val,
      date: chartData[closestIndex].date
    });
  };

  const handleTrendMouseLeave = () => {
    setHoveredPoint(null);
  };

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
    'Bakery & Dessert',
    'Beverages & Alcohol',
    'Dairy',
    'Grains & Dry Goods',
    'Other',
    'Poultry & Meat',
    'Seafood',
    'Spices & Oils',
    'Vegetables & Fruits'
  ];

  useEffect(() => {
    fetchData();
  }, []);

  // Close category dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setExpandedCategory(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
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

  // Keep details updated when items change
  const selectedItem = useMemo(() => {
    return rawItems.find(item => item._id === selectedItemId) || null;
  }, [rawItems, selectedItemId]);

  useEffect(() => {
    if (selectedItem) {
      setCachedSelectedItem(selectedItem);
      setEditName(selectedItem.name);
      setEditCategory(selectedItem.category);
      setEditUnit(selectedItem.unit);
      
      let displayedMinStock = selectedItem.minimumStock;
      let displayedUnitCost = selectedItem.unitCost;
      if (selectedItem.unit === 'gram' || selectedItem.unit === 'ml') {
        displayedMinStock = selectedItem.minimumStock / 1000;
        displayedUnitCost = selectedItem.unitCost * 1000;
      }
      setEditMinStock(displayedMinStock.toString());
      setEditUnitCost(displayedUnitCost.toString());
      setIsEditingSettings(false);
    }
  }, [selectedItem]);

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
      setIsRegistering(false);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Server error creating raw item.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleInlineAdjustmentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItemId || !adjustmentQty || Number(adjustmentQty) <= 0) return;

    setActionSubmitting(true);
    
    try {
      const quantity = Number(adjustmentQty);
      const isAddition = adjustmentType === 'in';
      const actualQty = isAddition ? quantity : -quantity;
      const calculatedType = isAddition ? 'in' : 'waste';
      const defaultReason = isAddition ? 'Restock / Purchase delivery' : 'Kitchen wastage logging';
      const reason = adjustmentReason.trim() || defaultReason;

      // Quantity units conversion: check if selected item is stored in gram or ml
      let scaledQty = actualQty;
      if (selectedItem.unit === 'gram' || selectedItem.unit === 'ml') {
        scaledQty = actualQty * 1000;
      }

      if (calculatedType === 'waste' && selectedItem.currentStock < Math.abs(scaledQty)) {
        showToast('Cannot deduct more than current stock level.', 'error');
        setActionSubmitting(false);
        return;
      }

      const res = await fetch('/api/raw-items/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawItemId: selectedItemId,
          quantity: scaledQty,
          type: calculatedType,
          reason
        })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to submit movement log');

      // Update local state stock levels
      setRawItems(prev => prev.map(item => 
        item._id === selectedItemId ? { ...item, currentStock: data.data.currentStock } : item
      ));

      // Fetch updated logs
      const movementsRes = await fetch('/api/raw-items/movements').then(r => r.json());
      if (movementsRes.success) setMovements(movementsRes.data);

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

  const handleQuickAdjustment = async (amount, type) => {
    setActionSubmitting(true);
    try {
      let scaledQty = amount;
      if (cachedSelectedItem.unit === 'gram' || cachedSelectedItem.unit === 'ml') {
        scaledQty = amount * 1000;
      }
      
      if (type === 'waste' && cachedSelectedItem.currentStock < scaledQty) {
        showToast('Cannot deduct more than current stock level.', 'error');
        setActionSubmitting(false);
        return;
      }
      
      const res = await fetch('/api/raw-items/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawItemId: selectedItemId,
          quantity: type === 'waste' ? -scaledQty : scaledQty,
          type,
          reason: type === 'in' ? 'Quick Restock Adjustment' : 'Quick Wastage Adjustment'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to apply adjustment');
      
      setRawItems(prev => prev.map(item => 
        item._id === selectedItemId ? { ...item, currentStock: data.data.currentStock } : item
      ));
      
      const movementsRes = await fetch('/api/raw-items/movements').then(r => r.json());
      if (movementsRes.success) setMovements(movementsRes.data);
      
      showToast(type === 'in' ? `Stock level increased by +${amount}` : `Stock level decreased by -${amount}`, 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error updating stock level', 'error');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleCustomSubmit = async (val, type, setInputState) => {
    const numVal = Number(val);
    if (!numVal || numVal <= 0) return;
    if (setInputState) setInputState(''); // clear input
    
    setActionSubmitting(true);
    try {
      let scaledQty = numVal;
      if (cachedSelectedItem.unit === 'gram' || cachedSelectedItem.unit === 'ml') {
        scaledQty = numVal * 1000;
      }
      
      if (type === 'waste' && cachedSelectedItem.currentStock < scaledQty) {
        showToast('Cannot deduct more than current stock level.', 'error');
        setActionSubmitting(false);
        return;
      }
      
      const res = await fetch('/api/raw-items/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawItemId: selectedItemId,
          quantity: type === 'waste' ? -scaledQty : scaledQty,
          type,
          reason: type === 'in' ? 'Custom Restock Adjustment' : 'Custom Wastage Adjustment'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to apply adjustment');
      
      setRawItems(prev => prev.map(item => 
        item._id === selectedItemId ? { ...item, currentStock: data.data.currentStock } : item
      ));
      
      const movementsRes = await fetch('/api/raw-items/movements').then(r => r.json());
      if (movementsRes.success) setMovements(movementsRes.data);
      
      showToast(type === 'in' ? `Stock level increased by +${numVal}` : `Stock level decreased by -${numVal}`, 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error updating stock level', 'error');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleCustomAdjustmentKeydown = async (e, type) => {
    if (e.key === 'Enter') {
      const val = Number(e.target.value);
      if (!val || val <= 0) return;
      e.target.value = ''; // clear input
      
      setActionSubmitting(true);
      try {
        let scaledQty = val;
        if (cachedSelectedItem.unit === 'gram' || cachedSelectedItem.unit === 'ml') {
          scaledQty = val * 1000;
        }
        
        const res = await fetch('/api/raw-items/movements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawItemId: selectedItemId,
            quantity: type === 'waste' ? -scaledQty : scaledQty,
            type,
            reason: type === 'in' ? 'Custom Restock' : 'Custom Wastage'
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to apply adjustment');
        
        setRawItems(prev => prev.map(item => 
          item._id === selectedItemId ? { ...item, currentStock: data.data.currentStock } : item
        ));
        
        const movementsRes = await fetch('/api/raw-items/movements').then(r => r.json());
        if (movementsRes.success) setMovements(movementsRes.data);
        
        showToast(type === 'in' ? `Stock level increased by +${val}` : `Stock level decreased by -${val}`, 'success');
      } catch (err) {
        console.error(err);
        showToast(err.message || 'Error updating stock level', 'error');
      } finally {
        setActionSubmitting(false);
      }
    }
  };

  const handleUpdateSettingsSubmit = async (e) => {
    e.preventDefault();
    setActionSubmitting(true);
    try {
      let finalMinStock = Number(editMinStock);
      let finalUnitCost = Number(editUnitCost);

      if (editUnit === 'gram' || editUnit === 'ml') {
        finalMinStock = finalMinStock * 1000;
        finalUnitCost = finalUnitCost / 1000;
      }

      const payload = {
        name: editName.trim(),
        category: editCategory,
        minimumStock: finalMinStock,
        unitCost: finalUnitCost
      };

      const res = await fetch(`/api/raw-items/${selectedItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update ingredient settings');

      setRawItems(prev => prev.map(item => item._id === selectedItemId ? data.data : item));
      setIsEditingSettings(false);
      showToast('Ingredient settings updated successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to update settings.', 'error');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleDeleteRawItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ingredient?')) return;
    setDeletingId(id);

    try {
      const res = await fetch(`/api/raw-items/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to delete ingredient');

      setRawItems(prev => prev.filter(item => item._id !== id));
      if (selectedItemId === id) setSelectedItemId(null);
      showToast('Ingredient deleted successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Could not delete ingredient.', 'error');
    } finally {
      setDeletingId(null);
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

  const handleBulkRestock = async () => {
    if (selectedRowIds.length === 0) return;
    setActionSubmitting(true);
    let successCount = 0;
    try {
      for (const id of selectedRowIds) {
        const item = rawItems.find(r => r._id === id);
        if (!item) continue;
        
        let qtyToAdd = 10;
        if (item.unit === 'gram' || item.unit === 'ml') {
          qtyToAdd = 10 * 1000;
        }

        const res = await fetch('/api/raw-items/movements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawItemId: id,
            quantity: qtyToAdd,
            type: 'in',
            reason: 'Bulk inventory restock adjustment'
          })
        });
        if (res.ok) {
          successCount++;
        }
      }
      showToast(`Bulk restocked ${successCount} ingredients.`, 'success');
      setSelectedRowIds([]);
      fetchData();
    } catch (err) {
      showToast('Failed to complete bulk restock operation.', 'error');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRowIds.length === 0) return;
    if (!window.confirm('Are you sure you want to delete these ingredients?')) return;
    setActionSubmitting(true);
    let successCount = 0;
    try {
      for (const id of selectedRowIds) {
        const res = await fetch(`/api/raw-items/${id}`, { method: 'DELETE' });
        if (res.ok) {
          successCount++;
        }
      }
      showToast(`Bulk deleted ${successCount} ingredients.`, 'success');
      if (selectedRowIds.includes(selectedItemId)) setSelectedItemId(null);
      setSelectedRowIds([]);
      fetchData();
    } catch (err) {
      showToast('Failed to complete bulk delete operation.', 'error');
    } finally {
      setActionSubmitting(false);
    }
  };

  // Filtered ingredients
  const filteredItems = useMemo(() => {
    return rawItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      
      let matchesSubTab = true;
      if (subTab === 'low') {
        matchesSubTab = item.currentStock <= item.minimumStock;
      } else if (subTab === 'out') {
        matchesSubTab = item.currentStock <= 0;
      }

      return matchesSearch && matchesCategory && matchesSubTab;
    });
  }, [rawItems, searchQuery, selectedCategory, subTab]);

  // Sorted ingredients
  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];
      
      if (sortConfig.key === 'status') {
        aValue = a.currentStock <= 0 ? 0 : a.currentStock <= a.minimumStock ? 1 : 2;
        bValue = b.currentStock <= 0 ? 0 : b.currentStock <= b.minimumStock ? 1 : 2;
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
  }, [filteredItems, sortConfig]);

  const activeCategories = useMemo(() => {
    const cats = Array.from(new Set(sortedItems.map(item => item.category).filter(Boolean)));
    return cats.sort();
  }, [sortedItems]);

  // Filtered movements logs list
  const filteredMovements = useMemo(() => {
    return movements.filter(m => {
      const rawItemName = m.rawItemId ? m.rawItemId.name : 'Unknown Ingredient';
      const matchesSearch = rawItemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.reason && m.reason.toLowerCase().includes(searchQuery.toLowerCase()));
      
      let matchesSubTab = true;
      if (subTab === 'in') {
        matchesSubTab = m.type === 'in';
      } else if (subTab === 'waste') {
        matchesSubTab = m.type === 'waste';
      }

      return matchesSearch && matchesSubTab;
    });
  }, [movements, searchQuery, subTab]);

  // Specific item movement logs
  const selectedItemMovements = useMemo(() => {
    if (!selectedItemId) return [];
    return movements.filter(m => {
      const itemIdStr = m.rawItemId?._id || m.rawItemId || '';
      return itemIdStr.toString() === selectedItemId.toString();
    });
  }, [movements, selectedItemId]);

  const lowStockCount = useMemo(() => {
    return rawItems.filter(item => item.currentStock <= item.minimumStock).length;
  }, [rawItems]);

  const totalValuation = useMemo(() => {
    return rawItems.reduce((sum, item) => sum + (item.currentStock * (item.unitCost || 0)), 0);
  }, [rawItems]);

  const logsStats = useMemo(() => {
    const restocks = movements.filter(m => m.type === 'in');
    const wastes = movements.filter(m => m.type === 'waste');
    
    const totalWasteVal = wastes.reduce((sum, m) => {
      const cost = m.rawItemId?.unitCost || 0;
      const qty = Math.abs(m.quantity);
      return sum + (qty * cost);
    }, 0);

    const totalRestockVal = restocks.reduce((sum, m) => {
      const cost = m.rawItemId?.unitCost || 0;
      const qty = Math.abs(m.quantity);
      return sum + (qty * cost);
    }, 0);

    return {
      totalRestockVal,
      totalWasteVal
    };
  }, [movements]);

  const formatUnitDisplay = (unit) => {
    if (unit === 'gram') return 'g';
    if (unit === 'litre') return 'l';
    return unit;
  };

  const getVisibleUnitLabel = (unit) => {
    if (unit === 'gram') return 'kg';
    if (unit === 'ml') return 'litre';
    return formatUnitDisplay(unit);
  };

  return (
    <div className="raw-mgmt-page px-4 sm:px-6 py-0 font-sans text-(--admin-text-primary)">
      {/* Toast Messages */}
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

      {loading && rawItems.length === 0 ? (
        <div className="raw-kds-grid animate-pulse">
          {/* Left Column Skeleton */}
          <div className="flex flex-col h-full overflow-hidden">
            {/* Search / Filter Console Skeleton */}
            <div className="bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-t-2xl border-b-0 space-y-4">
              {/* Tab selector skeleton */}
              <div className="h-7 bg-zinc-200/80 rounded-xl w-full"></div>
              {/* Sub-tab pills skeleton */}
              <div className="h-6 bg-zinc-200/80 rounded-lg w-full"></div>
              {/* Search bar skeleton */}
              <div className="h-8 bg-zinc-200/80 rounded-lg w-full"></div>
            </div>

            {/* List Queue Skeleton */}
            <div className="raw-queue-container bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-b-2xl flex-1 space-y-3">
              <div className="flex justify-between items-center px-2 py-1 bg-zinc-50 rounded-lg border border-zinc-200/50 mb-1">
                <div className="h-3 bg-zinc-200/80 rounded w-1/4"></div>
                <div className="h-3 bg-zinc-200/80 rounded w-1/6"></div>
              </div>
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 border border-zinc-200 rounded-2xl flex items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-2.5 w-2/3">
                    <div className="w-4 h-4 bg-zinc-200/80 rounded"></div>
                    <div className="space-y-1.5 w-full">
                      <div className="h-3 bg-zinc-200/80 rounded w-3/4"></div>
                      <div className="h-2 bg-zinc-200/80 rounded w-1/2"></div>
                    </div>
                  </div>
                  <div className="space-y-1.5 w-1/4 flex flex-col items-end">
                    <div className="h-3 bg-zinc-200/80 rounded w-3/4"></div>
                    <div className="h-2 bg-zinc-200/80 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column Skeleton */}
          <div className="raw-detail-container bg-(--admin-bg-surface) border border-(--admin-border) rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-6 p-4 bg-zinc-50 border border-zinc-200/50 rounded-2xl">
              <div className="w-[90px] h-[90px] rounded-full bg-zinc-200/80 shrink-0"></div>
              <div className="flex-1 space-y-3">
                <div className="h-3.5 bg-zinc-200/80 rounded-full w-2/3"></div>
                <div className="h-3 bg-zinc-200/80 rounded-full w-1/2"></div>
                <div className="h-3 bg-zinc-200/80 rounded-full w-1/3"></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="h-24 bg-white border border-zinc-200/60 rounded-2xl"></div>
              <div className="h-24 bg-white border border-dashed border-zinc-200 rounded-2xl"></div>
            </div>

            <div className="pt-4 border-t border-(--admin-border) space-y-4">
              <div className="h-3 bg-zinc-200/80 rounded w-1/4"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-16 bg-zinc-50 border border-zinc-200/50 rounded-xl"></div>
                <div className="h-16 bg-zinc-50 border border-zinc-200/50 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="raw-kds-grid">
          
          {/* ─── LEFT COLUMN: Master Inventory Control list ─── */}
          <div className="flex flex-col h-full overflow-hidden">
            
            {/* Search, Filter Console */}
            <div className="bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-t-2xl border-b-0 space-y-4">
              
              {/* Top activeTab buttons */}
              <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200/60">
                <button
                  onClick={() => {
                    setActiveTab('inventory');
                    setSubTab('all');
                    setSelectedItemId(null);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-1.5 ${
                    activeTab === 'inventory' 
                      ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50' 
                      : 'text-zinc-400 hover:text-zinc-700'
                  }`}
                >
                  <Layers size={11} />
                  <span>Stock Queue</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('logs');
                    setSubTab('all');
                    setSelectedItemId(null);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-1.5 ${
                    activeTab === 'logs' 
                      ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50' 
                      : 'text-zinc-400 hover:text-zinc-700'
                  }`}
                >
                  <History size={11} />
                  <span>Audit Logs</span>
                </button>
              </div>

              {/* Sub-tabs pills */}
              <div className="flex bg-zinc-50 p-1 rounded-lg border border-zinc-200/40">
                {activeTab === 'inventory' ? (
                  ['all', 'low', 'out'].map(tabName => (
                    <button
                      key={tabName}
                      onClick={() => setSubTab(tabName)}
                      className={`flex-1 py-1 rounded text-[8px] font-bold uppercase tracking-wider transition-all duration-150 ${
                        subTab === tabName
                          ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/30'
                          : 'text-zinc-450 hover:text-zinc-700'
                      }`}
                    >
                      {tabName === 'all' ? 'All Stock' : tabName === 'low' ? 'Low Stock' : 'Out of Stock'}
                    </button>
                  ))
                ) : (
                  ['all', 'in', 'waste'].map(tabName => (
                    <button
                      key={tabName}
                      onClick={() => setSubTab(tabName)}
                      className={`flex-1 py-1 rounded text-[8px] font-bold uppercase tracking-wider transition-all duration-150 ${
                        subTab === tabName
                          ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/30'
                          : 'text-zinc-450 hover:text-zinc-700'
                      }`}
                    >
                      {tabName === 'all' ? 'All Logs' : tabName === 'in' ? 'Restocks' : 'Wastage'}
                    </button>
                  ))
                )}
              </div>

              {/* Search and Category wrapper */}
              <div className="space-y-3">
                <div className="relative">
                  <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input 
                    type="text" 
                    placeholder={activeTab === 'inventory' ? 'Search ingredients...' : 'Search logs...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-zinc-450 transition-all text-zinc-800 placeholder-zinc-400 shadow-sm"
                  />
                </div>

                {activeTab === 'inventory' && (
                  <div className="relative cdd-trigger-wrapper">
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
                )}
              </div>
            </div>

            {/* Scrollable List container */}
            <div className="raw-queue-container bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-b-2xl flex-1 space-y-3">
              
              {/* Bulk actions HUD for inventory items selection */}
              {activeTab === 'inventory' && selectedRowIds.length > 0 && (
                <div className="table-bulk-actions-bar">
                  <span className="bulk-actions-count">{selectedRowIds.length} items selected</span>
                  <div className="bulk-actions-btn-group">
                    <button 
                      onClick={handleBulkRestock} 
                      className="bulk-action-btn primary-action"
                      disabled={actionSubmitting}
                    >
                      Restock (+10)
                    </button>
                    <button 
                      onClick={handleBulkDelete} 
                      className="bulk-action-btn danger-action"
                      disabled={actionSubmitting}
                    >
                      Delete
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

              {/* List items rendering */}
              {activeTab === 'inventory' ? (
                <>
                  {/* Select all header toggle when list contains items */}
                  {sortedItems.length > 0 && (
                    <div className="flex justify-between items-center px-2 py-1 bg-zinc-50 rounded-lg border border-zinc-200/50 mb-1">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input 
                          type="checkbox"
                          checked={sortedItems.length > 0 && selectedRowIds.length === sortedItems.length}
                          onChange={() => toggleSelectAll(sortedItems)}
                          className="table-checkbox"
                        />
                        <span className="text-[9px] font-bold text-zinc-650 uppercase tracking-widest">Select All Items</span>
                      </label>
                      <button 
                        onClick={() => requestSort(sortConfig.key === 'name' ? 'currentStock' : 'name')}
                        className="text-[9px] font-bold text-zinc-500 hover:text-zinc-800 uppercase tracking-wider transition-all"
                      >
                        Sort: {sortConfig.key === 'name' ? 'Alphabetical' : 'Stock Levels'} {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </button>
                    </div>
                  )}

                  <div ref={categoriesRef} className="grid grid-cols-1 gap-3 mb-6 items-start relative">
                    {activeCategories.map((catName, idx) => {
                      const isExpanded = expandedCategory?.trim().toLowerCase() === catName.trim().toLowerCase();
                      const categoryItems = sortedItems.filter(
                        item => item.category?.trim().toLowerCase() === catName.trim().toLowerCase()
                      );

                      return (
                        <div key={catName} className="relative flex flex-col">
                          <button
                            onClick={() => setExpandedCategory(isExpanded ? null : catName)}
                            className={`p-4 border rounded-2xl flex items-center justify-between transition-all cursor-pointer font-bold uppercase tracking-wider text-[11px] w-full ${
                              isExpanded 
                                ? 'active-category-btn text-white shadow-sm' 
                                : 'bg-zinc-50 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-100 text-zinc-800'
                            }`}
                          >
                            <span>{catName}</span>
                            <span className="text-[7.5px] opacity-75">{isExpanded ? '▲' : '▼'}</span>
                          </button>

                          {/* Dropdown Items: Floating directly from below the specific category button */}
                          {isExpanded && (
                            <div className="category-dropdown-left space-y-2.5 animate-in slide-in-from-top-2 duration-300">
                             
                              <div className="grid grid-cols-1 gap-2.5">
                                {categoryItems.map(item => {
                                  const isLow = item.currentStock <= item.minimumStock;
                                  const isOut = item.currentStock <= 0;
                                  const isSelected = selectedItemId === item._id;
                                  
                                  let displayedStock = item.currentStock;
                                  if (item.unit === 'gram' || item.unit === 'ml') {
                                    displayedStock = item.currentStock / 1000;
                                  }

                                  const isPieceUnit = ['piece', 'bottle', 'packet'].includes(item.unit);
                                  const isCritical = item.currentStock <= 0 || (isPieceUnit && displayedStock <= 5);
                                  const stockClass = isCritical ? 'stock-critical' : isLow ? 'stock-low' : 'stock-safe';

                                  return (
                                    <div 
                                      key={item._id}
                                      onClick={() => setSelectedItemId(isSelected ? null : item._id)}
                                      className={`kds-order-card p-4 flex flex-col gap-3 relative transition-all cursor-pointer ${stockClass} ${
                                        isSelected ? 'active-selected border-zinc-900 shadow-sm' : 'border-zinc-200 hover:border-zinc-400'
                                      }`}
                                      style={{
                                        borderLeft: isSelected ? '4px solid var(--gray-900)' : isCritical ? '4px solid #ef4444' : isLow ? '4px solid #f59e0b' : '4px solid #10b829'
                                      }}
                                    >
                                      <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2.5">
                                          <input 
                                            type="checkbox"
                                            checked={selectedRowIds.includes(item._id)}
                                            onClick={(e) => e.stopPropagation()} 
                                            onChange={() => toggleSelectRow(item._id)}
                                            className="table-checkbox"
                                          />
                                          <div>
                                            <span className="text-xs font-bold text-zinc-900 uppercase tracking-wider block">
                                              {item.name}
                                            </span>
                                            <span className="text-[9px] text-zinc-500 block mt-0.5 font-semibold uppercase tracking-wider">
                                              {item.category}
                                            </span>
                                          </div>
                                        </div>

                                        <div className="text-right">
                                          <span className={`text-[11px] font-mono font-bold block ${isLow ? 'text-amber-600' : 'text-zinc-900'}`}>
                                            {displayedStock.toFixed(2)} {getVisibleUnitLabel(item.unit)}
                                          </span>
                                          <span className="text-[8px] text-zinc-405 font-medium block mt-0.5">
                                            ₹{item.unitCost ? (item.unit === 'gram' || item.unit === 'ml' ? item.unitCost * 1000 : item.unitCost).toFixed(2) : '0.00'} / {getVisibleUnitLabel(item.unit)}
                                          </span>
                                        </div>
                                      </div>


                                    </div>
                                  );
                                })}
                              </div>
                              {categoryItems.length === 0 && (
                                <div className="text-center py-6 text-zinc-500 text-[9px] italic font-bold uppercase tracking-wider">
                                  No items catalogued.
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {sortedItems.length === 0 && (
                    <div className="text-center py-20 text-zinc-500 text-xs italic font-semibold">
                      No ingredients logged matching criteria.
                    </div>
                  )}
                </>
              ) : (
                <>
                  {filteredMovements.map(m => {
                    const isAdd = m.type === 'in';
                    const isWaste = m.type === 'waste';
                    const rawItemName = m.rawItemId ? m.rawItemId.name : 'Unknown Ingredient';
                    const rawItemUnit = m.rawItemId ? formatUnitDisplay(m.rawItemId.unit) : '';
                    
                    let displayedQty = m.quantity;
                    let displayedUnit = rawItemUnit;
                    if (m.rawItemId && (m.rawItemId.unit === 'gram' || m.rawItemId.unit === 'ml')) {
                      displayedQty = m.quantity / 1000;
                      displayedUnit = m.rawItemId.unit === 'gram' ? 'kg' : 'litre';
                    }

                    return (
                      <div 
                        key={m._id}
                        className="p-3.5 border border-zinc-200 rounded-xl bg-white flex flex-col gap-2 relative shadow-sm hover:border-zinc-350 transition-all"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[11px] font-bold text-zinc-955 block uppercase tracking-wide">
                              {rawItemName}
                            </span>
                            <span className="text-[9px] text-zinc-405 block font-mono mt-0.5">
                              {new Date(m.createdAt).toLocaleDateString()} {new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${
                              isAdd ? 'text-emerald-600' : isWaste ? 'text-rose-600' : 'text-amber-600'
                            }`}>
                              {isAdd ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                              {isAdd ? '+' : ''}{displayedQty.toFixed(2)} <span className="text-[8px] text-zinc-400 font-semibold">{displayedUnit}</span>
                            </span>
                            <span className={`block text-[7px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border mt-1.5 text-center ${
                              isAdd ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : isWaste ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                            }`}>
                              {m.type}
                            </span>
                          </div>
                        </div>
                        <p className="text-[10px] text-zinc-500 line-clamp-1 border-t border-zinc-100 pt-2 font-medium">
                          Notes: {m.reason}
                        </p>
                      </div>
                    );
                  })}

                  {filteredMovements.length === 0 && (
                    <div className="text-center py-20 text-zinc-505 text-xs italic font-semibold">
                      No logs filed in system core.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ─── RIGHT COLUMN: Inspector / Forms double-layered workspace ─── */}
          <div className="raw-detail-container bg-(--admin-bg-surface) border border-(--admin-border) rounded-2xl relative text-(--admin-text-primary)">
            
            {/* ─── LAYER A: Inventory Tab Panels ─── */}
            {activeTab === 'inventory' && (() => {
              // Perform all inventory calculations here inside an IIFE
              const totalCount = rawItems.length;
              const outStockCount = rawItems.filter(item => item.currentStock <= 0).length;
              const lowStockCountLocal = rawItems.filter(item => item.currentStock <= item.minimumStock && item.currentStock > 0).length;
              const safeStockCount = totalCount - lowStockCountLocal - outStockCount;
              const healthPercentage = totalCount > 0 ? Math.round((safeStockCount / totalCount) * 100) : 100;
              
              const dashboardRadius = 45;
              const dashboardStroke = 6;
              const dashboardNormalizedRadius = dashboardRadius - dashboardStroke;
              const dashboardCircumference = dashboardNormalizedRadius * 2 * Math.PI;
              const dashboardStrokeDashoffset = dashboardCircumference - (healthPercentage / 100) * dashboardCircumference;
              
              let healthColor = '#10b981';
              if (healthPercentage < 50) healthColor = '#ef4444';
              else if (healthPercentage < 80) healthColor = '#f59e0b';

              // Selected item details calculations
              let displayedStock = 0;
              let displayedMinStock = 0;
              let displayedUnitCost = 0;
              let displayedValuation = 0;
              let unitLabel = '';
              let progressPercent = 0;
              let thresholdPercent = 0;
              let markerX = 80;
              let markerY = 25;
              let strokeColor = '#10b981';
              let isCritical = false;
              let isLowStock = false;
              let isPieceUnit = false;

              let chartData = [];
              let minVal = 0;
              let maxVal = 10;
              let warningY = 35;
              let linePathD = '';
              let fillPathD = '';
              let getX = () => 0;
              let getY = () => 0;
              let coordPoints = [];

              const normalizedRadius = 55;
              const circumference = normalizedRadius * 2 * Math.PI;
              let strokeDashoffset = circumference;

              if (cachedSelectedItem) {
                unitLabel = getVisibleUnitLabel(cachedSelectedItem.unit);
                if (cachedSelectedItem.unit === 'gram' || cachedSelectedItem.unit === 'ml') {
                  displayedStock = cachedSelectedItem.currentStock / 1000;
                  displayedMinStock = cachedSelectedItem.minimumStock / 1000;
                  displayedUnitCost = cachedSelectedItem.unitCost * 1000;
                } else {
                  displayedStock = cachedSelectedItem.currentStock;
                  displayedMinStock = cachedSelectedItem.minimumStock;
                  displayedUnitCost = cachedSelectedItem.unitCost;
                }
                displayedValuation = cachedSelectedItem.currentStock * cachedSelectedItem.unitCost;

                isPieceUnit = ['piece', 'bottle', 'packet'].includes(cachedSelectedItem.unit);
                isCritical = cachedSelectedItem.currentStock <= 0 || (isPieceUnit && displayedStock <= 5);
                isLowStock = cachedSelectedItem.currentStock <= cachedSelectedItem.minimumStock;

                if (isCritical) {
                  strokeColor = '#ef4444';
                } else if (isLowStock) {
                  strokeColor = '#f59e0b';
                } else {
                  strokeColor = '#10b981';
                }

                const maxRef = Math.max(displayedMinStock * 2.5, displayedStock, 1);
                progressPercent = Math.min((displayedStock / maxRef) * 100, 100);
                thresholdPercent = Math.min((displayedMinStock / maxRef) * 100, 100);

                strokeDashoffset = circumference - (progressPercent / 100) * circumference;

                const angleInRad = ((thresholdPercent / 100) * 360 - 90) * Math.PI / 180;
                markerX = 80 + normalizedRadius * Math.cos(angleInRad);
                markerY = 80 + normalizedRadius * Math.sin(angleInRad);

                // Trend graph data points parse
                let currentVal = cachedSelectedItem.currentStock;
                const isScaled = cachedSelectedItem.unit === 'gram' || cachedSelectedItem.unit === 'ml';
                const divisor = isScaled ? 1000 : 1;

                const revMovs = [...selectedItemMovements].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                const points = [{
                  val: currentVal / divisor,
                  date: new Date()
                }];

                for (const m of revMovs) {
                  currentVal = currentVal - m.quantity;
                  points.push({
                    val: currentVal / divisor,
                    date: new Date(m.createdAt)
                  });
                }

                if (points.length === 1) {
                  points.push({
                    val: currentVal / divisor,
                    date: new Date(Date.now() - 24 * 60 * 60 * 1000)
                  });
                }

                chartData = points.reverse();

                if (chartData.length >= 2) {
                  const vals = chartData.map(p => p.val);
                  minVal = Math.min(...vals, 0);
                  maxVal = Math.max(...vals, displayedMinStock * 1.5, 1);

                  const chartWidth = 500;
                  const chartHeight = 100;
                  const xPadding = 15;
                  const yPadding = 15;

                  getX = (index) => xPadding + (index / (chartData.length - 1)) * (chartWidth - 2 * xPadding);
                  getY = (val) => {
                    const range = maxVal - minVal || 1;
                    return chartHeight - yPadding - ((val - minVal) / range) * (chartHeight - 2 * yPadding);
                  };

                  warningY = getY(displayedMinStock);

                  coordPoints = chartData.map((p, i) => ({
                    x: getX(i),
                    y: getY(p.val)
                  }));

                  linePathD = coordPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
                  fillPathD = `${linePathD} L ${coordPoints[coordPoints.length - 1].x.toFixed(1)} 85 L ${coordPoints[0].x.toFixed(1)} 85 Z`;
                }
              }

              return (
                <>
                  {/* 1. Dashboard Operations Hub panel */}
                  <div className={`kds-panel ${(!selectedItemId && !isRegistering) ? 'active' : ''}`}>
                    <div className="flex flex-col h-full justify-between gap-5">
                      <div>
                       
                        
                        {/* Dynamic Stock Health Circular Stats Chart */}
                        <div className="flex items-center gap-6 p-4 bg-zinc-50 border border-zinc-200/50 rounded-2xl mb-5 shadow-inner">
                          <div className="relative w-[90px] h-[90px] shrink-0">
                            <svg width="90" height="90">
                              <circle
                                stroke="#e4e4e7"
                                fill="transparent"
                                strokeWidth={dashboardStroke}
                                r={dashboardNormalizedRadius}
                                cx={45}
                                cy={45}
                              />
                              <circle
                                stroke={healthColor}
                                fill="transparent"
                                strokeWidth={dashboardStroke}
                                strokeDasharray={dashboardCircumference + ' ' + dashboardCircumference}
                                style={{ strokeDashoffset: dashboardStrokeDashoffset }}
                                strokeLinecap="round"
                                r={dashboardNormalizedRadius}
                                cx={45}
                                cy={45}
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                              <span className="text-[15px] font-black text-zinc-900 leading-none">{healthPercentage}%</span>
                              <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">Healthy</span>
                            </div>
                          </div>

                          <div className="flex-1 space-y-1.5">
                            <div 
                              onClick={() => {
                                setSubTab('all');
                                setSelectedItemId(null);
                              }} 
                              className="flex items-center justify-between cursor-pointer hover:bg-zinc-100/60 p-1 rounded-lg transition-all"
                              title="Show all inventory items"
                            >
                              <span className="text-[8.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">Optimal</span>
                              <span className="text-xs font-mono font-bold text-zinc-800">{safeStockCount}</span>
                            </div>
                            <div 
                              onClick={() => {
                                setSubTab('low');
                                setSelectedItemId(null);
                              }} 
                              className="flex items-center justify-between cursor-pointer hover:bg-zinc-100/60 p-1 rounded-lg transition-all"
                              title="Filter left queue by low stock"
                            >
                              <span className="text-[8.5px] font-bold text-amber-700 bg-amber-50 border border-amber-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">Low Stock</span>
                              <span className="text-xs font-mono font-bold text-zinc-800">{lowStockCountLocal}</span>
                            </div>
                            <div 
                              onClick={() => {
                                setSubTab('out');
                                setSelectedItemId(null);
                              }} 
                              className="flex items-center justify-between cursor-pointer hover:bg-zinc-100/60 p-1 rounded-lg transition-all"
                              title="Filter left queue by depleted stock"
                            >
                              <span className="text-[8.5px] font-bold text-rose-700 bg-rose-50 border border-rose-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">Depleted</span>
                              <span className="text-xs font-mono font-bold text-zinc-800">{outStockCount}</span>
                            </div>
                          </div>
                        </div>

                        {/* Split Action Pathways */}
                        <div className="grid grid-cols-2 gap-3.5">
                          
                          {/* Pathway A: Visual instruction guide */}
                          <div className="flex flex-col justify-between items-center p-4 bg-white border border-zinc-200/50 rounded-2xl shadow-sm text-center gap-3">
                            <div className="select-card-illustration flex flex-col gap-1.5 p-2.5 bg-zinc-50 border border-zinc-150 rounded-xl w-full select-none">
                              <div className="w-full h-4 rounded bg-zinc-200/40 flex items-center px-1.5 justify-between">
                                <div className="w-1/3 h-1.5 rounded bg-zinc-450/20"></div>
                                <div className="w-3 h-1.5 rounded bg-zinc-450/20"></div>
                              </div>
                              <div className="w-full h-5 rounded bg-zinc-900 flex items-center px-1.5 justify-between shadow-sm relative border-l-2 border-zinc-500">
                                <div className="w-1/2 h-2 rounded bg-white/50"></div>
                                <div className="w-4 h-1.5 rounded bg-white/30"></div>
                                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-zinc-400 border border-white animate-ping"></span>
                              </div>
                              <div className="w-full h-4 rounded bg-zinc-200/40 flex items-center px-1.5 justify-between">
                                <div className="w-1/4 h-1.5 rounded bg-zinc-450/20"></div>
                                <div className="w-2.5 h-1.5 rounded bg-zinc-450/20"></div>
                              </div>
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Inspect Stock Card</span>
                          </div>

                          {/* Pathway B: Add New Portal */}
                          <button
                            type="button"
                            onClick={() => setIsRegistering(true)}
                            className="flex flex-col justify-center items-center p-4 bg-white border border-dashed border-zinc-200 hover:border-zinc-500 rounded-2xl shadow-sm text-center gap-3 cursor-pointer group transition-all"
                          >
                            <div className="w-10 h-10 rounded-full bg-zinc-50 group-hover:bg-zinc-900 border border-zinc-200 group-hover:border-zinc-900 flex items-center justify-center text-zinc-650 group-hover:text-white transition-all shadow-sm">
                              <Plus size={16} strokeWidth={2.5} />
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 group-hover:text-zinc-900 transition-colors">Add Ingredient</span>
                          </button>

                        </div>

                        {/* Attention Required List */}
                        {(() => {
                          const lowStockItems = rawItems.filter(item => item.currentStock <= item.minimumStock && item.currentStock > 0);
                          const depletedItems = rawItems.filter(item => item.currentStock <= 0);
                          
                          return (
                            <div className="mt-6 space-y-3">
                              <p className="text-[9px] tracking-[0.25em] text-zinc-450 uppercase font-bold">Attention Required</p>
                              {(lowStockItems.length > 0 || depletedItems.length > 0) ? (
                                <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                                  {depletedItems.map(item => (
                                    <div 
                                      key={item._id}
                                      onClick={() => {
                                        setSelectedItemId(item._id);
                                        setExpandedCategory(item.category);
                                      }}
                                      className="p-3 bg-rose-50/40 border border-rose-100 hover:border-rose-300 rounded-xl flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01] shadow-sm"
                                    >
                                      <div className="min-w-0 flex-1 pr-3">
                                        <span className="text-xs font-bold text-rose-950 block truncate">{item.name}</span>
                                        <span className="text-[8px] text-rose-500 font-bold uppercase tracking-wider block mt-0.5">{item.category}</span>
                                      </div>
                                      <div className="text-right shrink-0">
                                        <span className="text-[8px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">Depleted</span>
                                      </div>
                                    </div>
                                  ))}
                                  {lowStockItems.map(item => {
                                    let displayedStock = item.currentStock;
                                    let unitLabel = getVisibleUnitLabel(item.unit);
                                    if (item.unit === 'gram' || item.unit === 'ml') {
                                      displayedStock = item.currentStock / 1000;
                                    }
                                    return (
                                      <div 
                                        key={item._id}
                                        onClick={() => {
                                          setSelectedItemId(item._id);
                                          setExpandedCategory(item.category);
                                        }}
                                        className="p-3 bg-amber-50/40 border border-amber-100 hover:border-amber-300 rounded-xl flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01] shadow-sm"
                                      >
                                        <div className="min-w-0 flex-1 pr-3">
                                          <span className="text-xs font-bold text-amber-950 block truncate">{item.name}</span>
                                          <span className="text-[8px] text-amber-500 font-bold uppercase tracking-wider block mt-0.5">{item.category}</span>
                                        </div>
                                        <div className="text-right shrink-0 flex items-center gap-2">
                                          <span className="text-[9px] font-mono font-bold text-amber-700">
                                            {displayedStock.toFixed(2)} {unitLabel}
                                          </span>
                                          <span className="text-[8px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Low</span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="p-4 rounded-2xl bg-emerald-50/30 border border-emerald-100/60 flex items-center gap-3.5 shadow-sm">
                                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-sm">
                                    <Check size={16} strokeWidth={3} />
                                  </div>
                                  <div>
                                    <p className="text-[10px] font-black text-emerald-950 uppercase tracking-wide">All Systems Nominal</p>
                                    <p className="text-[8.5px] text-emerald-600 font-semibold mt-0.5">All stock items are safely within targets.</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      {/* HQ Global statistics cards */}
                      <div className="pt-4 border-t border-(--admin-border) space-y-3">
                        <p className="text-[9px] tracking-[0.25em] text-zinc-455 uppercase font-bold">Financial Valuation Overview</p>
                        <div className="grid grid-cols-2 gap-3.5">
                          <div className="p-3.5 bg-zinc-50/50 border border-zinc-200/60 rounded-xl">
                            <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Total Catalogued</span>
                            <span className="text-base font-black text-zinc-900 block mt-1">{totalCount} items</span>
                          </div>
                          <div className="p-3.5 bg-zinc-50/50 border border-zinc-200/60 rounded-xl">
                            <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Total Stock Worth</span>
                            <span className="text-base font-black text-zinc-900 block mt-1 truncate">₹{totalValuation.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Register Ingredient Form panel */}
                  <div className={`kds-panel ${(!selectedItemId && isRegistering) ? 'active' : ''}`}>
                    <div className="flex flex-col h-full justify-between gap-6">
                      <div>
                        <div className="flex justify-between items-center mb-4 border-b border-(--admin-border) pb-3.5">
                          <h2 className="raw-panel-title !mb-0 !border-b-0 !pb-0">Register Ingredient</h2>
                          <button
                            type="button"
                            onClick={() => setIsRegistering(false)}
                            className="py-1 px-2.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-900 text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                          >
                            <X size={10} />
                            <span>Cancel</span>
                          </button>
                        </div>
                        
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
                                placeholder="Category"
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
                                placeholder="Unit"
                                required
                                name="unit"
                              />
                            </div>
                          </div>

                          <div className="raw-form-grid">
                            <div className="raw-field">
                              <label className="raw-label">Initial Stock ({formData.unit === 'gram' ? 'g' : formData.unit === 'ml' ? 'ml' : formData.unit})</label>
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
                              <label className="raw-label">Min Alert Stock ({formData.unit === 'gram' ? 'g' : formData.unit === 'ml' ? 'ml' : formData.unit})</label>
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
                              Est. Unit Cost (₹ per {formData.unit}) <span className="raw-optional">(optional)</span>
                            </label>
                            <input
                              className="raw-input"
                              type="number"
                              placeholder="e.g. 350"
                              value={formData.unitCost}
                              onChange={e => setFormData({ ...formData, unitCost: e.target.value })}
                            />
                          </div>

                          <div className="raw-form-footer pt-2">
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
                    </div>
                  </div>

                  {/* 3. Detailed Selected Ingredient Inspector panel */}
                  <div className={`kds-panel ${selectedItemId ? 'active' : ''}`} style={{ overflow: 'hidden' }}>
                    {cachedSelectedItem && (
                      <div className="flex flex-col h-full justify-between overflow-hidden">
                        
                        {/* Fixed Header */}
                        <div className="shrink-0 mb-3.5">
                          <div className="flex justify-between items-center mb-3">
                            <button 
                              className="py-1 px-2.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-900 text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                              onClick={() => setSelectedItemId(null)}
                            >
                              ← Dashboard
                            </button>
                            <button 
                              className="p-1.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-455 hover:text-zinc-800 transition-all flex items-center justify-center shadow-sm"
                              onClick={() => setSelectedItemId(null)}
                              title="Close Inspector"
                            >
                              <X size={12} />
                            </button>
                          </div>

                          <div className="flex justify-between items-center gap-4 pb-3 border-b border-(--admin-border)">
                            <div className="min-w-0 flex-1">
                              <h2 className="text-base font-black uppercase tracking-wide text-zinc-900 leading-tight truncate">
                                {cachedSelectedItem.name}
                              </h2>
                              <p className="text-[8.5px] text-zinc-400 mt-0.5 uppercase tracking-widest font-bold">
                                {cachedSelectedItem.category}
                              </p>
                            </div>

                            <div className="shrink-0">
                              {isCritical ? (
                                <span className="raw-badge badge-out">Alert Out</span>
                              ) : isLowStock ? (
                                <span className="raw-badge badge-low">Alert Low</span>
                              ) : (
                                <span className="raw-badge badge-ok">Optimal</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Scrollable Content Body */}
                        <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-3.5">
                          
                          {/* Tactile Adjust Steering Console */}
                          <div className="bg-zinc-50 border border-zinc-200/50 rounded-2xl p-4 flex flex-col items-center">
                            
                            <div className="flex items-center justify-center gap-5 w-full">
                              
                              {/* Glowing Subtract Tactile Card */}
                              <button
                                type="button"
                                onClick={() => handleQuickAdjustment(1, 'waste')}
                                disabled={actionSubmitting}
                                className="tactile-adjust-card flex flex-col items-center justify-center cursor-pointer border border-rose-200/60 hover:bg-rose-50/50 bg-white active:scale-95 text-rose-600 transition-all rounded-2xl w-14 h-20 shadow-sm shrink-0"
                                title={`Deduct 1 ${unitLabel} (Waste)`}
                              >
                                <Minus size={18} strokeWidth={3} />
                                <span className="text-[8px] font-bold text-rose-500 mt-1 uppercase">-1 {unitLabel}</span>
                              </button>

                              {/* Central Interactive Radial Gauge */}
                              <div className="relative w-[130px] h-[130px] shrink-0 flex items-center justify-center">
                                <svg width="130" height="130" className="radial-gauge-svg">
                                  <circle
                                    stroke="rgba(24, 24, 27, 0.04)"
                                    fill="transparent"
                                    strokeWidth={7}
                                    r={normalizedRadius}
                                    cx={65}
                                    cy={65}
                                  />
                                  <circle
                                    stroke={strokeColor}
                                    fill="transparent"
                                    strokeWidth={7}
                                    strokeDasharray={circumference + ' ' + circumference}
                                    style={{ 
                                      strokeDashoffset,
                                      transition: 'stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.4s ease'
                                    }}
                                    strokeLinecap="round"
                                    r={normalizedRadius}
                                    cx={65}
                                    cy={65}
                                  />
                                  {/* Warning alert marker dot */}
                                  <circle
                                    cx={65 + normalizedRadius * Math.cos(((thresholdPercent / 100) * 360 - 90) * Math.PI / 180)}
                                    cy={65 + normalizedRadius * Math.sin(((thresholdPercent / 100) * 360 - 90) * Math.PI / 180)}
                                    r={4.5}
                                    fill="#f59e0b"
                                    stroke="#ffffff"
                                    strokeWidth={1.5}
                                    className="threshold-marker-dot shadow-sm"
                                  />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-1">
                                  <span className="text-xl font-black tracking-tight text-zinc-900 leading-none">{displayedStock.toFixed(2)}</span>
                                  <span className="text-[7.5px] uppercase font-black text-zinc-400 mt-1 tracking-wider">{unitLabel}</span>
                                </div>
                              </div>

                              {/* Glowing Add Tactile Card */}
                              <button
                                type="button"
                                onClick={() => handleQuickAdjustment(1, 'in')}
                                disabled={actionSubmitting}
                                className="tactile-adjust-card flex flex-col items-center justify-center cursor-pointer border border-emerald-200/60 hover:bg-emerald-50/50 bg-white active:scale-95 text-emerald-600 transition-all rounded-2xl w-14 h-20 shadow-sm shrink-0"
                                title={`Add 1 ${unitLabel} (Restock)`}
                              >
                                <Plus size={18} strokeWidth={3} />
                                <span className="text-[8px] font-bold text-emerald-500 mt-1 uppercase">+1 {unitLabel}</span>
                              </button>

                            </div>

                            {/* Symmetrical Adjustment Pills & Custom Inputs Console */}
                            <div className="flex justify-between items-center gap-4 mt-5 w-full">
                              
                              {/* Left Columns (Wastage subtract) */}
                              <div className="flex-1 flex flex-col gap-2.5">
                                <div className="flex flex-wrap justify-end gap-1.5 w-full">
                                  {[5, 10, 25].map(amount => (
                                    <button
                                      key={`sub-${amount}`}
                                      type="button"
                                      onClick={() => handleQuickAdjustment(amount, 'waste')}
                                      disabled={actionSubmitting}
                                      className="px-2 py-1 bg-white border border-rose-100 hover:bg-rose-600 hover:text-white hover:border-rose-600 rounded-md text-[8.5px] font-mono font-bold transition-all shadow-sm cursor-pointer"
                                    >
                                      -{amount}
                                    </button>
                                  ))}
                                </div>
                                
                                <div className="relative w-full">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder={`Deduct (${unitLabel})`}
                                    onChange={(e) => setCustomSubQty(e.target.value)}
                                    value={customSubQty}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        handleCustomSubmit(customSubQty, 'waste', setCustomSubQty);
                                      }
                                    }}
                                    className="w-full bg-white border border-rose-150 rounded-lg pl-2.5 pr-7 py-1.5 text-[9px] focus:outline-none focus:border-rose-500 transition-all font-mono text-zinc-800 placeholder-rose-350/50 shadow-inner"
                                  />
                                  {customSubQty && Number(customSubQty) > 0 && (
                                    <button 
                                      onClick={() => handleCustomSubmit(customSubQty, 'waste', setCustomSubQty)}
                                      className="absolute right-1.5 top-1/2 -translate-y-1/2 text-rose-600 hover:text-rose-800 transition-colors p-0.5"
                                      title="Confirm Wastage"
                                    >
                                      <Check size={12} strokeWidth={3} />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Right Columns (Restock add) */}
                              <div className="flex-1 flex flex-col gap-2.5">
                                <div className="flex flex-wrap justify-start gap-1.5 w-full">
                                  {[5, 10, 25].map(amount => (
                                    <button
                                      key={`add-${amount}`}
                                      type="button"
                                      onClick={() => handleQuickAdjustment(amount, 'in')}
                                      disabled={actionSubmitting}
                                      className="px-2 py-1 bg-white border border-emerald-100 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 rounded-md text-[8.5px] font-mono font-bold transition-all shadow-sm cursor-pointer"
                                    >
                                      +{amount}
                                    </button>
                                  ))}
                                </div>
                                
                                <div className="relative w-full">
                                  <input
                                    type="number"
                                    step="0.01"
                                    placeholder={`Add (${unitLabel})`}
                                    onChange={(e) => setCustomAddQty(e.target.value)}
                                    value={customAddQty}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        handleCustomSubmit(customAddQty, 'in', setCustomAddQty);
                                      }
                                    }}
                                    className="w-full bg-white border border-emerald-150 rounded-lg pl-2.5 pr-7 py-1.5 text-[9px] focus:outline-none focus:border-emerald-500 transition-all font-mono text-zinc-800 placeholder-emerald-350/50 shadow-inner"
                                  />
                                  {customAddQty && Number(customAddQty) > 0 && (
                                    <button 
                                      onClick={() => handleCustomSubmit(customAddQty, 'in', setCustomAddQty)}
                                      className="absolute right-1.5 top-1/2 -translate-y-1/2 text-emerald-600 hover:text-emerald-800 transition-colors p-0.5"
                                      title="Confirm Restock"
                                    >
                                      <Check size={12} strokeWidth={3} />
                                    </button>
                                  )}
                                </div>
                              </div>

                            </div>
                          </div>

                          {/* Dynamic Trend Graph Visualizer */}
                          <div className="bg-zinc-50 border border-zinc-200/50 rounded-2xl p-4 flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                              <p className="text-[8.5px] tracking-[0.25em] text-zinc-455 uppercase font-bold">Stock Trend & Usage</p>
                              <span className="text-[8px] font-mono text-zinc-400 font-bold bg-white border border-zinc-200 px-2 py-0.5 rounded shadow-sm">
                                {chartData.length} checkpoints
                              </span>
                            </div>

                            {chartData.length >= 2 ? (
                              <>
                                <div className="relative w-full h-[120px] mt-1 select-none">
                                  <svg 
                                    viewBox="0 0 500 100" 
                                    className="w-full h-full overflow-visible cursor-crosshair"
                                    onMouseMove={(e) => handleTrendMouseMove(e, coordPoints, chartData)}
                                    onMouseLeave={handleTrendMouseLeave}
                                  >
                                    <defs>
                                      <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
                                        <stop offset="100%" stopColor={strokeColor} stopOpacity="0.00" />
                                      </linearGradient>
                                    </defs>
                                    
                                    {/* Grid lines (baseline and top boundary) */}
                                    <line x1="15" y1="85" x2="485" y2="85" stroke="#f4f4f5" strokeWidth="1" />
                                    <line x1="15" y1="15" x2="485" y2="15" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="2 2" />
                                    
                                    {/* Min Alert Threshold Line */}
                                    {displayedMinStock > 0 && warningY >= 15 && warningY <= 85 && (
                                      <g>
                                        <line 
                                          x1="15" 
                                          y1={warningY} 
                                          x2="485" 
                                          y2={warningY} 
                                          stroke="#f59e0b" 
                                          strokeWidth="1.25" 
                                          strokeDasharray="3 3" 
                                        />
                                        <text 
                                          x="18" 
                                          y={warningY > 30 ? warningY - 4 : warningY + 10} 
                                          fill="#d97706" 
                                          fontSize="7" 
                                          fontWeight="700" 
                                          className="uppercase tracking-wider select-none font-sans"
                                        >
                                          Alert Min ({displayedMinStock.toFixed(2)})
                                        </text>
                                      </g>
                                    )}

                                    {/* Gradient fill */}
                                    {fillPathD && (
                                      <path d={fillPathD} fill="url(#trendGradient)" />
                                    )}
                                    
                                    {/* Sparkline Path */}
                                    {linePathD && (
                                      <path 
                                        d={linePathD} 
                                        fill="none" 
                                        stroke={strokeColor} 
                                        strokeWidth="2" 
                                        strokeLinecap="round" 
                                        strokeLinejoin="round" 
                                      />
                                    )}

                                    {/* Clean static anchor dots: only Start and Latest points, preventing caterpillar clutter */}
                                    {coordPoints.length >= 2 && (
                                      <g pointerEvents="none">
                                        {/* Start point */}
                                        <circle 
                                          cx={coordPoints[0].x} 
                                          cy={coordPoints[0].y} 
                                          r="3" 
                                          fill="#ffffff" 
                                          stroke={strokeColor} 
                                          strokeWidth="1.5" 
                                        />
                                        {/* End/Latest point */}
                                        <circle 
                                          cx={coordPoints[coordPoints.length - 1].x} 
                                          cy={coordPoints[coordPoints.length - 1].y} 
                                          r="4" 
                                          fill={strokeColor} 
                                          stroke="#ffffff" 
                                          strokeWidth="1.5" 
                                        />
                                      </g>
                                    )}

                                    {/* Interactive vertical hover line */}
                                    {hoveredPoint && (
                                      <line 
                                        x1={hoveredPoint.x} 
                                        y1="15" 
                                        x2={hoveredPoint.x} 
                                        y2="85" 
                                        stroke="#e4e4e7" 
                                        strokeWidth="1.5" 
                                        strokeDasharray="3 3" 
                                        pointerEvents="none"
                                      />
                                    )}

                                    {/* Highlighted active hover point */}
                                    {hoveredPoint && (
                                      <g pointerEvents="none">
                                        <circle 
                                          cx={hoveredPoint.x} 
                                          cy={hoveredPoint.y} 
                                          r="7" 
                                          fill={strokeColor} 
                                          stroke="#ffffff" 
                                          strokeWidth="1.5" 
                                          className="animate-ping opacity-60"
                                        />
                                        <circle 
                                          cx={hoveredPoint.x} 
                                          cy={hoveredPoint.y} 
                                          r="5" 
                                          fill={strokeColor} 
                                          stroke="#ffffff" 
                                          strokeWidth="1.5" 
                                        />
                                      </g>
                                    )}
                                  </svg>

                                  {/* Sleek Floating HTML Tooltip overlay */}
                                  {hoveredPoint && (
                                    <div 
                                      className="absolute bg-zinc-900/95 backdrop-blur-md text-white rounded-xl p-2.5 shadow-xl border border-zinc-800 pointer-events-none z-50 flex flex-col gap-1 transition-all duration-75"
                                      style={{
                                        left: `${(hoveredPoint.x / 500) * 100}%`,
                                        transform: hoveredPoint.x > 250 ? 'translateX(-110%)' : 'translateX(10%)',
                                        top: '10px'
                                      }}
                                    >
                                      <span className="font-mono text-zinc-400 font-bold leading-none text-[7px] uppercase tracking-wider">
                                        {new Date(hoveredPoint.date).toLocaleDateString()} {new Date(hoveredPoint.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                      </span>
                                      <span className="text-xs font-black leading-none mt-0.5">
                                        {hoveredPoint.val.toFixed(2)} <span className="text-[8px] text-zinc-405 font-bold uppercase">{unitLabel}</span>
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <div className="flex justify-between items-center text-[8px] text-zinc-400 font-bold uppercase mt-1">
                                  <span>Start: {chartData[0].val.toFixed(2)} {unitLabel}</span>
                                  <span>Current: {chartData[chartData.length - 1].val.toFixed(2)} {unitLabel}</span>
                                </div>
                              </>
                            ) : (
                              <div className="text-center py-6 text-zinc-450 text-[9px] italic font-bold uppercase tracking-wider bg-white border border-zinc-150 rounded-xl">
                                Not enough data to map trends.
                              </div>
                            )}
                          </div>

                          {/* Config Settings Accordion / Details Form */}
                          <div className="bg-zinc-50/50 border border-zinc-200/60 rounded-2xl p-4 space-y-3.5">
                            <div className="flex justify-between items-center">
                              <p className="text-[8.5px] tracking-[0.25em] text-zinc-455 uppercase font-bold">Ingredient Details & Limits</p>
                              <button
                                type="button"
                                onClick={() => setIsEditingSettings(!isEditingSettings)}
                                className="text-[8px] font-bold text-zinc-800 hover:text-zinc-955 uppercase tracking-widest flex items-center gap-1 bg-white border border-zinc-200 rounded px-2 py-0.5 hover:bg-zinc-100 transition-all shadow-sm cursor-pointer"
                              >
                                <Edit2 size={8} />
                                <span>{isEditingSettings ? 'Cancel' : 'Edit'}</span>
                              </button>
                            </div>

                            {isEditingSettings ? (
                              <form onSubmit={handleUpdateSettingsSubmit} className="space-y-3.5">
                                <div className="raw-field">
                                  <label className="raw-label">Ingredient name</label>
                                  <input
                                    type="text"
                                    className="raw-input"
                                    value={editName}
                                    onChange={e => setEditName(e.target.value)}
                                    required
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-3.5">
                                  <div className="raw-field">
                                    <label className="raw-label">Min Alert Stock ({unitLabel})</label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      className="raw-input"
                                      value={editMinStock}
                                      onChange={e => setEditMinStock(e.target.value)}
                                      required
                                    />
                                  </div>
                                  <div className="raw-field">
                                    <label className="raw-label">Cost per {unitLabel} (₹)</label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      className="raw-input"
                                      value={editUnitCost}
                                      onChange={e => setEditUnitCost(e.target.value)}
                                    />
                                  </div>
                                </div>

                                <div className="raw-field">
                                  <label className="raw-label">Category</label>
                                  <CustomDropdown
                                    options={categories.map(c => ({ value: c, label: c }))}
                                    value={editCategory}
                                    onChange={val => setEditCategory(val)}
                                  />
                                </div>

                                <button
                                  type="submit"
                                  disabled={actionSubmitting}
                                  className="w-full py-2 bg-zinc-900 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all cursor-pointer"
                                >
                                  {actionSubmitting ? 'Saving Changes...' : 'Save Settings'}
                                </button>
                              </form>
                            ) : (
                              <div className="grid grid-cols-2 gap-2.5">
                                <div className="flex items-center gap-2 p-2 bg-white border border-zinc-200/40 rounded-xl">
                                  <Package size={11} className="text-zinc-400 shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">ID Name</span>
                                    <span className="text-[9px] font-bold text-zinc-800 truncate block mt-0.5" title={cachedSelectedItem.name}>{cachedSelectedItem.name}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 p-2 bg-white border border-zinc-200/40 rounded-xl">
                                  <Layers size={11} className="text-zinc-400 shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Category</span>
                                    <span className="text-[9px] font-bold text-zinc-800 truncate block mt-0.5">{cachedSelectedItem.category}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 p-2 bg-white border border-zinc-200/40 rounded-xl">
                                  <AlertTriangle size={11} className="text-amber-500 shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Alert Min</span>
                                    <span className="text-[9px] font-bold text-zinc-800 block mt-0.5">{displayedMinStock.toFixed(2)} {unitLabel}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 p-2 bg-white border border-zinc-200/40 rounded-xl">
                                  <TrendingUp size={11} className="text-emerald-500 shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Supplier Rate</span>
                                    <span className="text-[9px] font-bold text-zinc-800 block mt-0.5">₹{displayedUnitCost.toFixed(2)}/{unitLabel}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Ingredient specific timeline history logs */}
                          <div className="space-y-3 pl-1">
                            <p className="text-[8.5px] tracking-[0.25em] text-zinc-450 uppercase font-bold">Activity Trail</p>
                            <div className="max-h-[160px] overflow-y-auto space-y-3 pr-1 scrollbar-thin pl-2.5 border-l border-zinc-200 relative">
                              {selectedItemMovements.map(m => {
                                const isAdd = m.type === 'in';
                                const isWaste = m.type === 'waste';
                                
                                let displayedQty = m.quantity;
                                let displayedUnit = formatUnitDisplay(cachedSelectedItem.unit);
                                if (cachedSelectedItem.unit === 'gram' || cachedSelectedItem.unit === 'ml') {
                                  displayedQty = m.quantity / 1000;
                                  displayedUnit = cachedSelectedItem.unit === 'gram' ? 'kg' : 'litre';
                                }

                                return (
                                  <div key={m._id} className="relative flex justify-between items-start group">
                                    {/* Timeline Circle Bullet */}
                                    <span 
                                      className={`absolute -left-[19.5px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm ${
                                        isAdd ? 'bg-emerald-500' : isWaste ? 'bg-rose-500' : 'bg-amber-500'
                                      }`}
                                      style={{ transform: 'translateX(-50%)' }}
                                    />
                                    
                                    <div className="flex-1 min-w-0 pr-2">
                                      <div className="flex justify-between items-start">
                                        <div className="min-w-0 flex-1">
                                          <span className={`text-[9.5px] font-bold block leading-none ${
                                            isAdd ? 'text-emerald-700' : isWaste ? 'text-rose-700' : 'text-amber-700'
                                          }`}>
                                            {isAdd ? '+' : ''}{displayedQty.toFixed(2)} {displayedUnit}
                                          </span>
                                          <span className="text-[8.5px] text-zinc-500 block mt-1 leading-tight font-medium" title={m.reason}>
                                            {m.reason}
                                          </span>
                                        </div>
                                        
                                        <div className="text-right shrink-0">
                                          <span className="text-[7.5px] text-zinc-400 font-mono block leading-none">
                                            {new Date(m.createdAt).toLocaleDateString()}
                                          </span>
                                          <span className="text-[7.5px] text-zinc-400 font-mono block mt-1 leading-none">
                                            {new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                              {selectedItemMovements.length === 0 && (
                                <p className="text-center py-6 text-zinc-405 text-[8.5px] italic font-bold uppercase tracking-wider pl-0">
                                  No movements logged.
                                </p>
                              )}
                            </div>
                          </div>

                        </div>

                        {/* Footer Delete action bar */}
                        <div className="shrink-0 pt-3 border-t border-(--admin-border) flex gap-3">
                          <button
                            type="button"
                            onClick={() => handleDeleteRawItem(cachedSelectedItem._id)}
                            disabled={deletingId === cachedSelectedItem._id}
                            className="w-full py-2 bg-rose-50/50 hover:bg-rose-600 hover:text-white border border-rose-200 text-rose-600 text-[8.5px] font-bold uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <Trash2 size={11} />
                            <span>{deletingId === cachedSelectedItem._id ? 'Deleting...' : 'Delete Ingredient'}</span>
                          </button>
                        </div>

                      </div>
                    )}
                  </div>
                </>
              );
            })()}

            {/* ─── LAYER B: Logs Tab Panels ─── */}
            {activeTab === 'logs' && (
              <div className="kds-panel active">
                <div className="flex flex-col h-full justify-between gap-6">
                  
                  <div>
                    <h2 className="raw-panel-title">System Audit Control</h2>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-6">HQ Stock Activity statistics & logs</p>

                    {/* Stats Dashboard in Logs tab */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      <div className="p-4 bg-zinc-50 border border-zinc-200/60 rounded-2xl flex flex-col justify-between min-h-[110px]">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <TrendingUp size={14} className="text-emerald-500" />
                            <span className="text-[8.5px] text-zinc-400 font-bold uppercase tracking-wider block">Restock Value Logging</span>
                          </div>
                          <span className="text-2xl font-black text-zinc-900 block mt-3">₹{logsStats.totalRestockVal.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                        </div>
                        <span className="text-[8px] text-zinc-500 block mt-1 font-semibold">Total purchases delivery logged</span>
                      </div>

                      <div className="p-4 bg-rose-50/20 border border-rose-200/40 rounded-2xl flex flex-col justify-between min-h-[110px]">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <TrendingDown size={14} className="text-rose-500" />
                            <span className="text-[8.5px] text-rose-800 font-bold uppercase tracking-wider block">Wastage Valuation</span>
                          </div>
                          <span className="text-2xl font-black text-rose-900 block mt-3">₹{logsStats.totalWasteVal.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                        </div>
                        <span className="text-[8px] text-rose-600 block mt-1 font-semibold">Total spillage / spoilage logged</span>
                      </div>

                    </div>
                  </div>

                  {/* Operational verification check */}
                  <div className="pt-4 border-t border-(--admin-border) space-y-3">
                    <p className="text-[10px] tracking-[0.2em] text-zinc-500 uppercase font-bold">Operational Verification</p>
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/50 text-zinc-650 text-[10px] leading-relaxed font-medium">
                      All audit movements are stamped with a cryptographic timeline index. If discrepancies arise, perform a manual recalculation matching physical stock counts at counter.
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>

        </div>
      )}
    </div>
  );
}
