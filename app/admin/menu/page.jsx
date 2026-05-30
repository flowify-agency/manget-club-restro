'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import QRCode from 'qrcode';
import {
  Plus,
  Trash2,
  Check,
  Layers,
  Utensils,
  Sparkles,
  Info,
  Search,
  Filter,
  X,
  Printer,
  Download,
  BookOpen,
  Edit2,
  ChevronRight
} from 'lucide-react';
import CustomDropdown from './CustomDropdown';
import './menu.css';

const LoadMoreSentinel = ({ onLoadMore }) => {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        onLoadMore();
      }
    }, { threshold: 0.1 });

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [onLoadMore]);

  return (
    <div ref={sentinelRef} className="py-4 flex items-center justify-center">
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce mx-0.5" />
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce mx-0.5" style={{ animationDelay: '0.15s' }} />
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce mx-0.5" style={{ animationDelay: '0.3s' }} />
    </div>
  );
};

const OrderFrequencyGraph = ({ data = [] }) => {
  if (data.length === 0) return null;

  const maxVal = Math.max(...data.map(d => d.count), 1);
  const totalOrders = data.reduce((sum, d) => sum + d.count, 0);

  // SVG dimensions - Optimized for premium aspect ratio
  const width = 360;
  const height = 125;
  const paddingX = 30;
  const paddingY = 20;

  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // Generate points
  const points = data.map((d, i) => {
    const x = paddingX + (i * chartWidth) / (data.length - 1);
    const y = paddingY + chartHeight - (d.count * chartHeight) / maxVal;
    return { x, y, val: d.count, date: d.dateStr };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : '';

  return (
    <div className="bg-white  rounded-2xl p-3.5 space-y-2.5 shadow-sm max-w-[480px] w-full">
      <div className="flex justify-between items-center">
        <div>
          <span className="text-[7.5px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Order Frequency</span>
          <span className="text-[11px] font-black text-zinc-800 block mt-1">Last 7 Days Trend</span>
        </div>
        <div className="text-right">
          <span className="text-[7.5px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Total Ordered</span>
          <span className="text-[11px] font-black text-rose-600 block mt-0.5 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100/50">{totalOrders} units</span>
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id="chart-area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.00" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.5, 1].map((ratio, idx) => {
            const y = paddingY + chartHeight * ratio;
            const val = Math.round(maxVal * (1 - ratio));
            return (
              <g key={idx} className="opacity-45">
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="#e4e4e7"
                  strokeWidth="0.5"
                  strokeDasharray="4,4"
                />
                <text
                  x={paddingX - 6}
                  y={y + 2.5}
                  fill="#94a3b8"
                  fontSize="6.5"
                  fontWeight="bold"
                  textAnchor="end"
                  fontFamily="monospace"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area under the line */}
          {areaPath && (
            <path d={areaPath} fill="url(#chart-area-grad)" className="transition-all duration-300" />
          )}

          {/* Spark line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />
          )}

          {/* Circles at nodes */}
          {points.map((p, idx) => (
            <g key={idx} className="group cursor-pointer">
              <circle
                cx={p.x}
                cy={p.y}
                r="3.5"
                fill="#ffffff"
                stroke="#ef4444"
                strokeWidth="1.25"
                className="transition-all duration-200 hover:r-5 hover:fill-rose-50"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r="7"
                fill="transparent"
                className="peer"
              />
              {/* Tooltip on hover */}
              <g className="opacity-0 peer-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
                <rect
                  x={p.x - 22}
                  y={p.y - 18}
                  width="44"
                  height="12"
                  rx="3.5"
                  fill="#18181b"
                />
                <text
                  x={p.x}
                  y={p.y - 10}
                  fill="#ffffff"
                  fontSize="6"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  {p.val} ordered
                </text>
              </g>
            </g>
          ))}

          {/* X axis labels */}
          {points.map((p, idx) => (
            <text
              key={idx}
              x={p.x}
              y={height - paddingY + 14}
              fill="#71717a"
              fontSize="7"
              fontWeight="bold"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              {p.date}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default function AdminMenuPage() {
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' or 'tables'
  const [subTab, setSubTab] = useState('all'); // menu: 'all', 'veg', 'non-veg', 'hidden' | tables: 'all'
  const [selectedMenuItemId, setSelectedMenuItemId] = useState(null);
  const [selectedTableId, setSelectedTableId] = useState(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  // Core Data
  const [tables, setTables] = useState([]);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rawItems, setRawItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [qrCodes, setQrCodes] = useState({});
  const [loading, setLoading] = useState(true);

  // Redesign Panels Toggle
  const [isRegisteringMenu, setIsRegisteringMenu] = useState(false);
  const [isRegisteringTable, setIsRegisteringTable] = useState(false);

  // Add Item / Table Forms State
  const [menuData, setMenuData] = useState({
    name: '', category: '', price: '', description: '', isVeg: true, isAvailable: true
  });
  const [tableData, setTableData] = useState({
    tableNumber: '', seatingCapacity: '', zoneName: ''
  });

  // Edit State (inline details inspectors)
  const [isEditingMenu, setIsEditingMenu] = useState(false);
  const [isEditingTable, setIsEditingTable] = useState(false);

  // Menu inline edit forms state
  const [editMenuName, setEditMenuName] = useState('');
  const [editMenuCategory, setEditMenuCategory] = useState('');
  const [editMenuPrice, setEditMenuPrice] = useState('');
  const [editMenuDescription, setEditMenuDescription] = useState('');
  const [editMenuIsVeg, setEditMenuIsVeg] = useState(true);
  const [editMenuIsAvailable, setEditMenuIsAvailable] = useState(true);

  // Table inline edit forms state
  const [editTableNumber, setEditTableNumber] = useState('');
  const [editTableCapacity, setEditTableCapacity] = useState('');
  const [editTableZoneName, setEditTableZoneName] = useState('');

  // Category Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [catAdding, setCatAdding] = useState(false);
  const [catError, setCatError] = useState('');
  const catInputRef = useRef(null);

  // Selection transition caching
  const [cachedSelectedMenuItem, setCachedSelectedMenuItem] = useState(null);
  const [cachedSelectedTable, setCachedSelectedTable] = useState(null);

  // Recipe inline form states
  const [newIngredientId, setNewIngredientId] = useState('');
  const [newIngredientQty, setNewIngredientQty] = useState('');
  const [recipeSubmitting, setRecipeSubmitting] = useState(false);

  // UI toast feedback
  const [toast, setToast] = useState({ message: '', type: 'success', show: false });
  const [menuSubmitting, setMenuSubmitting] = useState(false);
  const [tableSubmitting, setTableSubmitting] = useState(false);
  const [menuSuccess, setMenuSuccess] = useState(false);
  const [tableSuccess, setTableSuccess] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [selectedQrTable, setSelectedQrTable] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);

  // Progressive loading: track visible count per category (default 15)
  const ITEMS_PER_PAGE = 15;
  const [categoryVisibleCounts, setCategoryVisibleCounts] = useState({});

  const getVisibleCount = useCallback((catName) => {
    return categoryVisibleCounts[catName] || ITEMS_PER_PAGE;
  }, [categoryVisibleCounts]);

  const showMoreInCategory = useCallback((catName) => {
    setCategoryVisibleCounts(prev => ({
      ...prev,
      [catName]: (prev[catName] || ITEMS_PER_PAGE) + ITEMS_PER_PAGE
    }));
  }, []);

  // Reset visible counts when category collapses or filters change
  useEffect(() => {
    setCategoryVisibleCounts({});
  }, [subTab, selectedCategoryFilter, searchQuery]);

  // Notification helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type, show: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // Focus Category Modal Input
  useEffect(() => {
    if (catModalOpen) {
      setTimeout(() => catInputRef.current?.focus(), 80);
    }
  }, [catModalOpen]);

  // Close Category Modal on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') closeCatModal(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Fetch core databases
  useEffect(() => {
    fetchData();
  }, []);

  // Sync caches when menu item selected changes
  const selectedMenuItem = useMemo(() => {
    return items.find(item => item._id === selectedMenuItemId) || null;
  }, [items, selectedMenuItemId]);

  const orderFrequencyData = useMemo(() => {
    if (!cachedSelectedMenuItem || orders.length === 0) return [];

    // Get last 7 days dates
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push({
        dateStr: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        rawDate: d.toDateString(),
        count: 0
      });
    }

    // Count quantities for this menuItemId in each order
    orders.forEach(order => {
      if (order.status === 'cancelled') return; // skip cancelled orders
      const orderDateStr = new Date(order.createdAt).toDateString();
      const matchingDate = dates.find(d => d.rawDate === orderDateStr);
      if (matchingDate) {
        order.items.forEach(item => {
          if (String(item.menuItemId) === String(cachedSelectedMenuItem._id)) {
            matchingDate.count += item.quantity || 0;
          }
        });
      }
    });

    return dates;
  }, [cachedSelectedMenuItem, orders]);

  const pairings = useMemo(() => {
    if (!cachedSelectedMenuItem?.analytics?.coOccurrences) return [];
    return [...cachedSelectedMenuItem.analytics.coOccurrences]
      .sort((a, b) => b.count - a.count)
      .slice(0, 2)
      .map(co => {
        const item = items.find(it => String(it._id) === String(co.menuItemId));
        return { name: item ? item.name : 'Other Item', count: co.count };
      });
  }, [cachedSelectedMenuItem, items]);

  useEffect(() => {
    if (selectedMenuItem) {
      setCachedSelectedMenuItem(selectedMenuItem);
      setEditMenuName(selectedMenuItem.name);
      setEditMenuCategory(selectedMenuItem.category);
      setEditMenuPrice(selectedMenuItem.price.toString());
      setEditMenuDescription(selectedMenuItem.description || '');
      setEditMenuIsVeg(selectedMenuItem.isVeg);
      setEditMenuIsAvailable(selectedMenuItem.isAvailable);
      setIsEditingMenu(false);
    }
  }, [selectedMenuItem]);

  // Sync caches when table selected changes
  const selectedTable = useMemo(() => {
    return tables.find(t => t._id === selectedTableId) || null;
  }, [tables, selectedTableId]);

  useEffect(() => {
    if (selectedTable) {
      setCachedSelectedTable(selectedTable);
      setEditTableNumber(selectedTable.tableNumber);
      setEditTableCapacity(selectedTable.seatingCapacity.toString());
      setEditTableZoneName(selectedTable.zoneName || '');
      setIsEditingTable(false);
    }
  }, [selectedTable]);

  // Generate QR codes for all tables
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

  // Auto-close registering view if selected item/table changes
  useEffect(() => {
    if (selectedMenuItemId) {
      setIsRegisteringMenu(false);
    }
  }, [selectedMenuItemId]);

  useEffect(() => {
    if (selectedTableId) {
      setIsRegisteringTable(false);
    }
  }, [selectedTableId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tablesRes, menuRes, catsRes, rawItemsRes, ordersRes] = await Promise.all([
        fetch('/api/tables').then(r => r.json()),
        fetch('/api/menu?all=true').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/raw-items').then(r => r.json()),
        fetch('/api/orders').then(r => r.json()),
      ]);
      if (tablesRes.success) setTables(tablesRes.data);
      if (menuRes.success) setItems(menuRes.data);
      if (catsRes.success) {
        setCategories(catsRes.data);
        if (catsRes.data.length > 0 && !menuData.category) {
          setMenuData(prev => ({ ...prev, category: catsRes.data[0].name }));
        }
      }
      if (rawItemsRes.success) setRawItems(rawItemsRes.data);
      if (ordersRes.success) setOrders(ordersRes.data || []);
    } catch (e) {
      console.error(e);
      showToast('Failed to connect to core database modules.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Add Category Handler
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

    setCategories(prev => [...prev, tempCat].sort((a, b) => a.name.localeCompare(b.name)));
    setMenuData(prev => ({ ...prev, category: trimmedName }));
    setEditMenuCategory(trimmedName);
    closeCatModal();

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmedName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add category');
      setCategories(prev => prev.map(cat => cat._id === tempId ? data.data : cat));
    } catch (err) {
      console.error(err);
      setCategories(originalCategories);
      showToast('Could not add category: ' + err.message, 'error');
    } finally {
      setCatAdding(false);
    }
  };

  // Add Menu Item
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
      isAvailable: menuData.isAvailable,
      ingredients: []
    };

    const originalItems = [...items];
    setItems(prev => [...prev, newItem]);
    const savedMenuData = { ...menuData };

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
      setItems(prev => prev.map(item => item._id === tempId ? data.data : item));
      showToast('Menu item registered successfully.', 'success');
      setIsRegisteringMenu(false);
    } catch (err) {
      console.error(err);
      setItems(originalItems);
      setMenuData(savedMenuData);
      showToast(err.message || 'Could not add menu item.', 'error');
    } finally {
      setMenuSubmitting(false);
    }
  };

  // Update Menu Item Details
  const handleUpdateMenuItem = async (e) => {
    e.preventDefault();
    if (!selectedMenuItemId) return;
    setMenuSubmitting(true);

    const updatedData = {
      name: editMenuName.trim(),
      category: editMenuCategory,
      price: Number(editMenuPrice),
      description: editMenuDescription.trim(),
      isVeg: editMenuIsVeg,
      isAvailable: editMenuIsAvailable
    };

    try {
      const res = await fetch(`/api/menu/${selectedMenuItemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update menu item');
      setItems(prev => prev.map(item => item._id === selectedMenuItemId ? data.data : item));
      setIsEditingMenu(false);
      showToast('Menu item updated successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error updating menu item', 'error');
    } finally {
      setMenuSubmitting(false);
    }
  };

  // Delete Menu Item
  const handleDeleteMenu = async (id) => {
    const originalItems = [...items];
    setDeletingId(id);
    setItems(prev => prev.filter(item => item._id !== id));
    if (selectedMenuItemId === id) setSelectedMenuItemId(null);

    try {
      const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete menu item');
      showToast('Menu item removed from catalog.', 'success');
    } catch (err) {
      console.error(err);
      setItems(originalItems);
      showToast('Could not remove menu item.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // Toggle availability state
  const toggleAvailability = async (id, currentStatus) => {
    // Guard: skip if item hasn't been saved to DB yet
    if (id.startsWith('temp_')) {
      showToast('Item is still saving. Please wait.', 'error');
      return;
    }

    setItems(prev => prev.map(item =>
      item._id === id ? { ...item, isAvailable: !currentStatus } : item
    ));

    try {
      const res = await fetch(`/api/menu/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !currentStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server rejected the update');
    } catch (err) {
      console.error('Toggle availability error:', err);
      setItems(prev => prev.map(item =>
        item._id === id ? { ...item, isAvailable: currentStatus } : item
      ));
      showToast('Availability update failed.', 'error');
    }
  };

  // Add Table
  const handleAddTable = async (e) => {
    e.preventDefault();
    setTableSubmitting(true);

    const tempId = 'temp_table_' + Date.now();
    const newTable = {
      _id: tempId,
      tableNumber: tableData.tableNumber,
      seatingCapacity: Number(tableData.seatingCapacity),
      zoneName: tableData.zoneName?.trim() || null
    };

    const originalTables = [...tables];
    setTables(prev => [...prev, newTable]);
    const savedTableData = { ...tableData };

    setTableData({ tableNumber: '', seatingCapacity: '', zoneName: '' });
    setTableSuccess(true);
    setTimeout(() => setTableSuccess(false), 2500);

    try {
      const res = await fetch('/api/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...savedTableData,
          seatingCapacity: Number(savedTableData.seatingCapacity),
          zoneName: savedTableData.zoneName?.trim() || null
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add table');
      setTables(prev => prev.map(t => t._id === tempId ? data.data : t));
      showToast('Table seating registered.', 'success');
      setIsRegisteringTable(false);
    } catch (err) {
      console.error(err);
      setTables(originalTables);
      setTableData(savedTableData);
      showToast(err.message || 'Could not add table.', 'error');
    } finally {
      setTableSubmitting(false);
    }
  };

  // Update Table Settings
  const handleUpdateTable = async (e) => {
    e.preventDefault();
    if (!selectedTableId) return;
    setTableSubmitting(true);

    const updatedData = {
      tableNumber: editTableNumber.trim(),
      seatingCapacity: Number(editTableCapacity),
      zoneName: editTableZoneName.trim() || null
    };

    try {
      const res = await fetch(`/api/tables/${selectedTableId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update table');
      setTables(prev => prev.map(t => t._id === selectedTableId ? data.data : t));
      setIsEditingTable(false);
      showToast('Table seating updated successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error updating table', 'error');
    } finally {
      setTableSubmitting(false);
    }
  };

  // Delete Table
  const handleDeleteTable = async (id) => {
    const originalTables = [...tables];
    setDeletingId(id);
    setTables(prev => prev.filter(t => t._id !== id));
    if (selectedTableId === id) setSelectedTableId(null);

    try {
      const res = await fetch(`/api/tables/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete table');
      showToast('Table seating removed from floor.', 'success');
    } catch (err) {
      console.error(err);
      setTables(originalTables);
      showToast('Could not remove table.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // Add Ingredient to Recipe mapping
  const handleAddIngredientToRecipe = async (e) => {
    e.preventDefault();
    if (!newIngredientId || !newIngredientQty || Number(newIngredientQty) <= 0) return;

    setRecipeSubmitting(true);
    try {
      const currentIngredients = selectedMenuItem.ingredients || [];
      const exists = currentIngredients.some(ing => ing.rawItemId === newIngredientId);
      if (exists) {
        showToast("This ingredient is already in the recipe. Remove it first.", "error");
        setRecipeSubmitting(false);
        return;
      }

      const updatedIngredients = [
        ...currentIngredients,
        {
          rawItemId: newIngredientId,
          quantity: Number(newIngredientQty)
        }
      ];

      const res = await fetch(`/api/menu/${selectedMenuItem._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: updatedIngredients })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to update recipe');

      setItems(prev => prev.map(item =>
        item._id === selectedMenuItem._id ? data.data : item
      ));
      setNewIngredientId('');
      setNewIngredientQty('');
      showToast("Ingredient added to recipe.", "success");
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Could not add ingredient to recipe.', 'error');
    } finally {
      setRecipeSubmitting(false);
    }
  };

  // Remove Ingredient from Recipe mapping
  const handleRemoveIngredientFromRecipe = async (rawItemId) => {
    setRecipeSubmitting(true);
    try {
      const currentIngredients = selectedMenuItem.ingredients || [];
      const updatedIngredients = currentIngredients.filter(ing => ing.rawItemId !== rawItemId);

      const res = await fetch(`/api/menu/${selectedMenuItem._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: updatedIngredients })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to update recipe');

      setItems(prev => prev.map(item =>
        item._id === selectedMenuItem._id ? data.data : item
      ));
      showToast("Ingredient removed from recipe.", "success");
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Could not remove ingredient.', 'error');
    } finally {
      setRecipeSubmitting(false);
    }
  };

  // Filter lists & sort keys mapping
  const sortedAndFilteredItems = useMemo(() => {
    let filtered = [...items];

    // 1. Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q))
      );
    }

    // 2. SubTab category filters
    if (subTab === 'veg') {
      filtered = filtered.filter(item => item.isVeg);
    } else if (subTab === 'non-veg') {
      filtered = filtered.filter(item => !item.isVeg);
    } else if (subTab === 'hidden') {
      filtered = filtered.filter(item => !item.isAvailable);
    }

    // 3. Dropdown filter
    if (selectedCategoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategoryFilter);
    }

    // 4. Sorting
    filtered.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      if (typeof aVal === 'string') {
        return sortConfig.direction === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      } else {
        return sortConfig.direction === 'asc'
          ? aVal - bVal
          : bVal - aVal;
      }
    });

    return filtered;
  }, [items, searchQuery, subTab, selectedCategoryFilter, sortConfig]);

  const activeCategories = useMemo(() => {
    const cats = new Set(sortedAndFilteredItems.map(item => item.category));
    return Array.from(cats).sort();
  }, [sortedAndFilteredItems]);

  const filteredTables = useMemo(() => {
    let filtered = [...tables];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.tableNumber.toString().toLowerCase().includes(q) ||
        (t.zoneName && t.zoneName.toLowerCase().includes(q))
      );
    }
    filtered.sort((a, b) => {
      const aNum = parseInt(a.tableNumber);
      const bNum = parseInt(b.tableNumber);
      if (!isNaN(aNum) && !isNaN(bNum)) {
        return aNum - bNum;
      }
      return a.tableNumber.toString().localeCompare(b.tableNumber.toString());
    });
    return filtered;
  }, [tables, searchQuery]);

  // Statistics Computations
  // Menu statistics
  const menuActiveCount = items.filter(item => item.isAvailable).length;
  const vegItemsCount = items.filter(item => item.isVeg).length;
  const nonVegItemsCount = items.filter(item => !item.isVeg).length;
  const hiddenItemsCount = items.filter(item => !item.isAvailable).length;
  const menuActivePercentage = items.length > 0 ? Math.round((menuActiveCount / items.length) * 100) : 100;

  const menuStrokeDashoffset = 245 - (menuActivePercentage / 100) * 245;
  let menuHealthColor = '#10b981';
  if (menuActivePercentage < 50) menuHealthColor = '#ef4444';
  else if (menuActivePercentage < 80) menuHealthColor = '#f59e0b';

  const unmappedItems = useMemo(() => {
    return items.filter(item => !item.ingredients || item.ingredients.length === 0);
  }, [items]);

  // Tables statistics
  const groupTablesCount = tables.filter(t => t.seatingCapacity >= 4).length;
  const coupleTablesCount = tables.filter(t => t.seatingCapacity < 4).length;
  const totalSeatingCapacity = tables.reduce((acc, t) => acc + t.seatingCapacity, 0);
  const averageSeatingCapacity = tables.length > 0 ? (totalSeatingCapacity / tables.length).toFixed(1) : 0;
  const tableGroupSeatingPercentage = tables.length > 0 ? Math.round((groupTablesCount / tables.length) * 100) : 100;

  const tableStrokeDashoffset = 245 - (tableGroupSeatingPercentage / 100) * 245;
  let tableHealthColor = '#10b981';
  if (tableGroupSeatingPercentage < 50) tableHealthColor = '#ef4444';
  else if (tableGroupSeatingPercentage < 80) tableHealthColor = '#f59e0b';

  const zonelessTables = useMemo(() => {
    return tables.filter(t => !t.zoneName);
  }, [tables]);

  // Loading skeleton UI
  if (loading) {
    return (
      <div className="menu-mgmt-page px-4 sm:px-6 py-0 font-sans text-(--admin-text-primary)">
        {/* Header */}


        <div className="menu-kds-grid animate-pulse">
          {/* Left Column Skeleton */}
          <div className="flex flex-col h-full overflow-hidden">
            <div className="bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-t-2xl border-b-0 space-y-4">
              <div className="h-7 bg-zinc-200/80 rounded-xl w-full animate-pulse"></div>
              <div className="h-6 bg-zinc-200/80 rounded-lg w-full animate-pulse"></div>
              <div className="h-8 bg-zinc-200/80 rounded-lg w-full animate-pulse"></div>
            </div>
            <div className="menu-queue-container bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-b-2xl flex-1 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 border border-zinc-200 rounded-2xl flex items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-2.5 w-2/3">
                    <div className="w-10 h-10 bg-zinc-200/80 rounded"></div>
                    <div className="space-y-1.5 w-full">
                      <div className="h-3 bg-zinc-200/80 rounded w-3/4"></div>
                      <div className="h-2 bg-zinc-200/80 rounded w-1/2"></div>
                    </div>
                  </div>
                  <div className="h-3 bg-zinc-200/80 rounded w-12"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column Skeleton */}
          <div className="menu-detail-container bg-(--admin-bg-surface) border border-(--admin-border) rounded-2xl p-6 space-y-6">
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
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-mgmt-page px-4 sm:px-6 py-0 font-sans text-(--admin-text-primary)">
      {/* Toast Alert messages */}
      {toast.message && (
        <div
          className={`menu-toast toast-${toast.type} ${toast.show ? 'toast-show' : 'toast-hide'}`}
          onAnimationEnd={() => {
            if (!toast.show) {
              setToast({ message: '', type: 'success', show: false });
            }
          }}
        >
          {toast.message}
        </div>
      )}



      {/* Primary Tab Selectors */}
      <div className="menu-kds-grid">

        {/* ─── LEFT COLUMN: Tabs and Lists Queues ─── */}
        <div className="flex flex-col h-full overflow-hidden">

          <div className="bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-t-2xl border-b-0 space-y-4">

            {/* Tab switch control */}
            <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200/60">
              <button
                onClick={() => {
                  setActiveTab('menu');
                  setSubTab('all');
                  setSelectedMenuItemId(null);
                  setSelectedTableId(null);
                }}
                className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-1.5 ${activeTab === 'menu'
                    ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50'
                    : 'text-zinc-400 hover:text-zinc-700'
                  }`}
              >
                <Utensils size={11} />
                <span>Menu Catalog</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('tables');
                  setSubTab('all');
                  setSelectedMenuItemId(null);
                  setSelectedTableId(null);
                }}
                className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-1.5 ${activeTab === 'tables'
                    ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50'
                    : 'text-zinc-400 hover:text-zinc-700'
                  }`}
              >
                <Layers size={11} />
                <span>Table Seating</span>
              </button>
            </div>

            {/* Tab filters segments & search console */}
            {activeTab === 'menu' ? (
              <>
                <div className="flex bg-zinc-50 p-1 rounded-lg border border-zinc-200/40">
                  {['all', 'veg', 'non-veg', 'hidden'].map(tabName => (
                    <button
                      key={tabName}
                      onClick={() => {
                        setSubTab(tabName);
                        setSelectedMenuItemId(null);
                      }}
                      className={`flex-1 py-1 rounded text-[8px] font-bold uppercase tracking-wider transition-all duration-150 ${subTab === tabName
                          ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/30'
                          : 'text-zinc-450 hover:text-zinc-700'
                        }`}
                    >
                      {tabName === 'all' ? 'All Items' : tabName === 'veg' ? 'Veg' : tabName === 'non-veg' ? 'Non-Veg' : 'Hidden'}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="relative">
                    <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      placeholder="Search menu items..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-zinc-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-zinc-450 transition-all text-zinc-800 placeholder-zinc-400 shadow-sm"
                    />
                  </div>

                  <div className="relative cdd-trigger-wrapper">
                    <CustomDropdown
                      options={[
                        { value: 'all', label: 'All Categories' },
                        ...categories.map(c => ({ value: c.name, label: c.name }))
                      ]}
                      value={selectedCategoryFilter}
                      onChange={val => setSelectedCategoryFilter(val)}
                      placeholder="All Categories"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div className="relative">
                  <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search tables..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-zinc-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-zinc-450 transition-all text-zinc-800 placeholder-zinc-400 shadow-sm"
                  />
                </div>
              </div>
            )}

          </div>

          {/* List Queue container */}
          <div className="menu-queue-container bg-(--admin-bg-surface) border border-(--admin-border) p-4 rounded-b-2xl flex-1 space-y-3">

            {activeTab === 'menu' ? (
              <div className="grid grid-cols-1 gap-3 mb-6 items-start relative">
                {activeCategories.map(catName => {
                  const isExpanded = expandedCategory?.trim().toLowerCase() === catName.trim().toLowerCase();
                  const categoryItems = sortedAndFilteredItems.filter(
                    item => item.category?.trim().toLowerCase() === catName.trim().toLowerCase()
                  );

                  return (
                    <div key={catName} className="relative flex flex-col">
                      <button
                        onClick={() => setExpandedCategory(isExpanded ? null : catName)}
                        className={`p-4 border rounded-2xl flex items-center justify-between transition-all cursor-pointer font-bold uppercase tracking-wider text-[11px] w-full ${isExpanded
                            ? 'bg-zinc-900 text-white shadow-sm border-zinc-900'
                            : 'bg-zinc-50 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-100 text-zinc-800'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{catName}</span>
                          <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded-full ${isExpanded
                              ? 'bg-white/20 text-white/80'
                              : 'bg-zinc-200/60 text-zinc-500'
                            }`}>{categoryItems.length}</span>
                        </div>
                        <span className="text-[7.5px] opacity-75">{isExpanded ? '▲' : '▼'}</span>
                      </button>

                      {isExpanded && (() => {
                        const visibleCount = getVisibleCount(catName);
                        const visibleItems = categoryItems.slice(0, visibleCount);
                        const hasMore = categoryItems.length > visibleCount;
                        const remainingCount = categoryItems.length - visibleCount;

                        return (
                          <div className="mt-2.5 space-y-2.5 pl-1 pr-1">
                            <div className="grid grid-cols-1 gap-2.5">
                              {visibleItems.map(item => {
                                const isSelected = selectedMenuItemId === item._id;
                                const hasRecipe = item.ingredients && item.ingredients.length > 0;

                                return (
                                  <div
                                    key={item._id}
                                    onClick={() => setSelectedMenuItemId(isSelected ? null : item._id)}
                                    className={`p-4 flex flex-col gap-3 relative transition-all cursor-pointer border rounded-2xl ${isSelected ? 'active-selected border-zinc-900 bg-white shadow-sm' : 'border-zinc-200 hover:border-zinc-400 bg-white'
                                      }`}
                                    style={{
                                      borderLeft: isSelected
                                        ? '4px solid var(--gray-900)'
                                        : !hasRecipe
                                          ? '4px solid #ef4444'
                                          : item.isVeg
                                            ? '4px solid #10b829'
                                            : '4px solid #d97706'
                                    }}
                                  >
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <span className="text-xs font-bold text-zinc-900 uppercase tracking-wider block">
                                          {item.name}
                                        </span>
                                        <span className="text-[8.5px] text-zinc-450 block mt-1 font-semibold uppercase tracking-wider">
                                          ₹{item.price} • {item.isVeg ? 'Veg' : 'Non-Veg'}
                                        </span>
                                      </div>
                                      <div className="flex flex-col items-end gap-1.5">
                                        {/* Inline availability toggle */}
                                        <div
                                          className="flex items-center gap-1.5 cursor-pointer select-none"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleAvailability(item._id, item.isAvailable);
                                          }}
                                          title={item.isAvailable ? 'Click to hide item' : 'Click to make active'}
                                        >
                                          <span className={`text-[7.5px] font-bold uppercase tracking-wider ${item.isAvailable ? 'text-emerald-600' : 'text-zinc-400'
                                            }`}>
                                            {item.isAvailable ? 'Active' : 'Hidden'}
                                          </span>
                                          <div className={`w-7 h-4 rounded-full relative transition-all duration-200 ${item.isAvailable ? 'bg-emerald-500' : 'bg-zinc-300'
                                            }`}>
                                            <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-all duration-200 ${item.isAvailable ? 'left-3.5' : 'left-0.5'
                                              }`} />
                                          </div>
                                        </div>
                                        <span className={`text-[7.5px] font-mono font-bold ${!hasRecipe ? 'text-rose-600' : 'text-zinc-400'
                                          }`}>
                                          Recipe ({item.ingredients?.length || 0})
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                              {categoryItems.length === 0 && (
                                <div className="text-center py-6 text-zinc-500 text-[9px] italic font-bold uppercase tracking-wider">
                                  No items catalogued.
                                </div>
                              )}
                            </div>

                            {/* Progressive load: Infinite Scroll Sentinel */}
                            {hasMore && (
                              <LoadMoreSentinel onLoadMore={() => showMoreInCategory(catName)} />
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
                {activeCategories.length === 0 && (
                  <div className="text-center py-20 text-zinc-550 text-xs italic font-semibold">
                    No menu items logged matching criteria.
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {filteredTables.map(t => {
                  const isSelected = selectedTableId === t._id;
                  const hasZone = t.zoneName;

                  return (
                    <div
                      key={t._id}
                      onClick={() => setSelectedTableId(isSelected ? null : t._id)}
                      className={`p-4 flex flex-col gap-3 relative transition-all cursor-pointer border rounded-2xl ${isSelected ? 'active-selected border-zinc-900 bg-white shadow-sm' : 'border-zinc-200 hover:border-zinc-400 bg-white'
                        }`}
                      style={{
                        borderLeft: isSelected
                          ? '4px solid var(--gray-900)'
                          : !hasZone
                            ? '4px solid #ef4444'
                            : '4px solid #10b829'
                      }}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3.5">
                          {qrCodes[t.tableNumber] ? (
                            <img
                              src={qrCodes[t.tableNumber]}
                              alt={`Table ${t.tableNumber}`}
                              className="w-10 h-10 border border-zinc-200 rounded p-0.5 bg-zinc-50 shadow-inner"
                            />
                          ) : (
                            <div className="w-10 h-10 border border-zinc-200 rounded bg-zinc-50 animate-pulse flex items-center justify-center text-[8px] text-zinc-400 font-bold">
                              QR...
                            </div>
                          )}
                          <div>
                            <span className="text-xs font-bold text-zinc-900 uppercase tracking-wider block">
                              Table {t.tableNumber}
                            </span>
                            <span className="text-[8.5px] text-zinc-450 block mt-1 font-semibold uppercase tracking-wider">
                              {t.seatingCapacity} Seats • {t.zoneName || 'No Zone assigned'}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          {!hasZone && (
                            <span className="text-[7.5px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                              Needs Zone
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {filteredTables.length === 0 && (
                  <div className="text-center py-20 text-zinc-500 text-xs italic font-semibold">
                    No tables logged matching criteria.
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

        {/* ─── RIGHT COLUMN: Inspector / Creator Workspace double-layered panels ─── */}
        <div className="menu-detail-container bg-(--admin-bg-surface) border border-(--admin-border) rounded-2xl relative text-(--admin-text-primary)">

          {/* ───────────────── MENU TAB PANELS ───────────────── */}
          {activeTab === 'menu' && (
            <>
              {/* Layer 1: Operations Hub Dashboard */}
              <div className={`menu-panel ${(!selectedMenuItemId && !isRegisteringMenu) ? 'active' : ''}`}>
                <div className="flex flex-col h-full justify-between gap-5">
                  <div>
                    <h2 className="text-base font-black uppercase tracking-wide text-zinc-900 mb-1">Menu Operations Hub</h2>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-5">Command center details for recipe mapping & active status</p>

                    {/* Stats Dial and metrics row */}
                    <div className="flex items-center gap-6 p-4 bg-zinc-50 border border-zinc-200/50 rounded-2xl mb-5 shadow-inner">
                      <div className="relative w-[90px] h-[90px] shrink-0">
                        <svg width="90" height="90">
                          <circle
                            stroke="#e4e4e7"
                            fill="transparent"
                            strokeWidth={6}
                            r={39}
                            cx={45}
                            cy={45}
                          />
                          <circle
                            stroke={menuHealthColor}
                            fill="transparent"
                            strokeWidth={6}
                            strokeDasharray={245}
                            style={{ strokeDashoffset: menuStrokeDashoffset }}
                            strokeLinecap="round"
                            r={39}
                            cx={45}
                            cy={45}
                            className="radial-gauge-svg"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                          <span className="text-[15px] font-black text-zinc-900 leading-none">{menuActivePercentage}%</span>
                          <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">Active</span>
                        </div>
                      </div>

                      <div className="flex-1 space-y-1.5">
                        <div
                          onClick={() => {
                            setSubTab('all');
                            setSelectedMenuItemId(null);
                          }}
                          className="flex items-center justify-between cursor-pointer hover:bg-zinc-100/60 p-1 rounded-lg transition-all"
                          title="Show all menu items"
                        >
                          <span className="text-[8.5px] font-bold text-zinc-700 bg-white border border-zinc-200 px-2 py-0.5 rounded-full uppercase tracking-wider">Total</span>
                          <span className="text-xs font-mono font-bold text-zinc-800">{items.length}</span>
                        </div>
                        <div
                          onClick={() => {
                            setSubTab('veg');
                            setSelectedMenuItemId(null);
                          }}
                          className="flex items-center justify-between cursor-pointer hover:bg-zinc-100/60 p-1 rounded-lg transition-all"
                          title="Filter by Vegetarian items"
                        >
                          <span className="text-[8.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">Veg</span>
                          <span className="text-xs font-mono font-bold text-zinc-800">{vegItemsCount}</span>
                        </div>
                        <div
                          onClick={() => {
                            setSubTab('non-veg');
                            setSelectedMenuItemId(null);
                          }}
                          className="flex items-center justify-between cursor-pointer hover:bg-zinc-100/60 p-1 rounded-lg transition-all"
                          title="Filter by Non-Vegetarian items"
                        >
                          <span className="text-[8.5px] font-bold text-amber-700 bg-amber-50 border border-amber-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">Non-Veg</span>
                          <span className="text-xs font-mono font-bold text-zinc-800">{nonVegItemsCount}</span>
                        </div>
                        <div
                          onClick={() => {
                            setSubTab('hidden');
                            setSelectedMenuItemId(null);
                          }}
                          className="flex items-center justify-between cursor-pointer hover:bg-zinc-100/60 p-1 rounded-lg transition-all"
                          title="Filter by hidden items"
                        >
                          <span className="text-[8.5px] font-bold text-zinc-550 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded-full uppercase tracking-wider">Hidden</span>
                          <span className="text-xs font-mono font-bold text-zinc-800">{hiddenItemsCount}</span>
                        </div>
                      </div>
                    </div>

                    {/* Pathways */}
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="flex flex-col justify-between items-center p-4 bg-white border border-zinc-200/50 rounded-2xl shadow-sm text-center gap-3 select-none">
                        <div className="select-card-illustration flex flex-col gap-1.5 p-2.5 bg-zinc-50 border border-zinc-150 rounded-xl w-full">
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
                        <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Inspect Menu Details</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsRegisteringMenu(true)}
                        className="flex flex-col justify-center items-center p-4 bg-white border border-dashed border-zinc-200 hover:border-zinc-500 rounded-2xl shadow-sm text-center gap-3 cursor-pointer group transition-all"
                      >
                        <div className="w-10 h-10 rounded-full bg-zinc-50 group-hover:bg-zinc-900 border border-zinc-200 group-hover:border-zinc-900 flex items-center justify-center text-zinc-655 group-hover:text-white transition-all shadow-sm">
                          <Plus size={16} strokeWidth={2.5} />
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 group-hover:text-zinc-900 transition-colors">Add Menu Item</span>
                      </button>
                    </div>

                    {/* Attention Required List */}
                    <div className="mt-6 space-y-3">
                      <p className="text-[9px] tracking-[0.25em] text-zinc-450 uppercase font-bold">Attention Required</p>
                      {unmappedItems.length > 0 ? (
                        <div className="max-h-[200px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                          {unmappedItems.map(item => (
                            <div
                              key={item._id}
                              onClick={() => {
                                setSelectedMenuItemId(item._id);
                                setExpandedCategory(item.category);
                              }}
                              className="p-3 bg-rose-50/40 border border-rose-100 hover:border-rose-300 rounded-xl flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01] shadow-sm"
                            >
                              <div className="min-w-0 flex-1 pr-3">
                                <span className="text-xs font-bold text-rose-950 block truncate">{item.name}</span>
                                <span className="text-[8px] text-rose-500 font-bold uppercase tracking-wider block mt-0.5">{item.category}</span>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-[8.5px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">No Recipe</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 rounded-2xl bg-emerald-50/30 border border-emerald-100/60 flex items-center gap-3.5 shadow-sm">
                          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-sm">
                            <Check size={16} strokeWidth={3} />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-emerald-950 uppercase tracking-wide">All Systems Nominal</p>
                            <p className="text-[8.5px] text-emerald-600 font-semibold mt-0.5">All menu items have ingredients mapped.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Operational statistics info */}
                  <div className="pt-4 border-t border-zinc-150/50 space-y-3">
                    <p className="text-[9px] tracking-[0.25em] text-zinc-455 uppercase font-bold">Catalog Statistics Overview</p>
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="p-3.5 bg-zinc-50/50 border border-zinc-200/60 rounded-xl">
                        <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Menu Categories</span>
                        <span className="text-base font-black text-zinc-900 block mt-1">{categories.length} sections</span>
                      </div>
                      <div className="p-3.5 bg-zinc-50/50 border border-zinc-200/60 rounded-xl">
                        <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Recipe Maps</span>
                        <span className="text-base font-black text-zinc-900 block mt-1">{items.length - unmappedItems.length} active</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Layer 2: Add Menu Item Form Panel */}
              <div className={`menu-panel ${(!selectedMenuItemId && isRegisteringMenu) ? 'active' : ''}`}>
                <div className="flex flex-col h-full justify-between gap-6">
                  <div>
                    <div className="flex justify-between items-center mb-4 border-b border-zinc-150/40 pb-3.5">
                      <div>
                        <h2 className="text-base font-black uppercase tracking-wide text-zinc-900">Add Menu Item</h2>
                        <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest">Register item in catalog</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsRegisteringMenu(false)}
                        className="py-1 px-2.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-900 text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                      >
                        <X size={10} />
                        <span>Cancel</span>
                      </button>
                    </div>

                    <form onSubmit={handleAddMenu} className="space-y-4">

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Item Name</label>
                        <input
                          className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-850"
                          type="text"
                          placeholder="e.g. Truffle Fries"
                          required
                          value={menuData.name}
                          onChange={e => setMenuData({ ...menuData, name: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center">
                            <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Category</label>
                            <button type="button" className="text-[8px] text-zinc-450 hover:text-zinc-800 font-bold uppercase tracking-wider flex items-center gap-0.5" onClick={openCatModal}>
                              <Plus size={9} /> Category
                            </button>
                          </div>
                          {categories.length === 0 ? (
                            <button type="button" className="text-left text-xs text-amber-500 font-bold underline" onClick={openCatModal}>
                              Create category
                            </button>
                          ) : (
                            <CustomDropdown
                              options={categories.map(c => ({ value: c.name, label: c.name }))}
                              value={menuData.category}
                              onChange={val => setMenuData({ ...menuData, category: val })}
                              placeholder="Select category"
                              required
                              name="category"
                            />
                          )}
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Price (₹)</label>
                          <input
                            className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-850"
                            type="number"
                            placeholder="e.g. 350"
                            required
                            min="0"
                            value={menuData.price}
                            onChange={e => setMenuData({ ...menuData, price: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Description (Optional)</label>
                        <input
                          className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-850"
                          type="text"
                          placeholder="Short description of the item..."
                          value={menuData.description}
                          onChange={e => setMenuData({ ...menuData, description: e.target.value })}
                        />
                      </div>

                      <div className="flex items-center gap-6 border-t border-b border-zinc-150/40 py-3.5 my-2">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={menuData.isVeg}
                            onChange={e => setMenuData(prev => ({ ...prev, isVeg: e.target.checked }))}
                            className="table-checkbox"
                          />
                          <span className="text-[8.5px] font-bold uppercase tracking-wider text-zinc-500">Vegetarian Option</span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={menuData.isAvailable}
                            onChange={e => setMenuData(prev => ({ ...prev, isAvailable: e.target.checked }))}
                            className="table-checkbox"
                          />
                          <span className="text-[8.5px] font-bold uppercase tracking-wider text-zinc-500">Available Now</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-zinc-900 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all"
                        disabled={menuSubmitting || categories.length === 0}
                      >
                        {menuSubmitting ? 'Registering...' : 'Add Item'}
                      </button>

                      {menuSuccess && (
                        <span className="text-[9px] text-emerald-600 font-bold block text-center mt-2 flex items-center justify-center gap-1">
                          <Check size={11} className="animate-bounce" /> Item added successfully.
                        </span>
                      )}

                    </form>
                  </div>
                </div>
              </div>

              {/* Layer 3: Menu Item Detailed Selection Inspector Panel */}
              <div className={`menu-panel ${selectedMenuItemId ? 'active' : ''}`}>
                {cachedSelectedMenuItem && (
                  <div className="flex flex-col h-full justify-between overflow-hidden">

                    {/* Header */}
                    <div className="shrink-0 mb-3.5">
                      <div className="flex justify-between items-center mb-3">
                        <button
                          className="py-1 px-2.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-900 text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                          onClick={() => setSelectedMenuItemId(null)}
                        >
                          ← Dashboard
                        </button>
                        <button
                          className="p-1.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-800 transition-all flex items-center justify-center shadow-sm"
                          onClick={() => setSelectedMenuItemId(null)}
                        >
                          <X size={12} />
                        </button>
                      </div>

                      <div className="flex justify-between items-center gap-4 pb-3 border-b border-zinc-150/40">
                        <div className="min-w-0 flex-1">
                          <h2 className="text-base font-black uppercase tracking-wide text-zinc-900 leading-tight truncate">
                            {cachedSelectedMenuItem.name}
                          </h2>
                          <p className="text-[8.5px] text-zinc-400 mt-0.5 uppercase tracking-widest font-bold">
                            {cachedSelectedMenuItem.category}
                          </p>
                        </div>
                        <div className="shrink-0 flex gap-1.5">
                          <span className={`text-[8px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${cachedSelectedMenuItem.isVeg
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : 'bg-amber-50 text-amber-700 border-amber-100'
                            }`}>
                            {cachedSelectedMenuItem.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                          <span className={`text-[8px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${cachedSelectedMenuItem.isAvailable
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : 'bg-zinc-50 text-zinc-500 border-zinc-200'
                            }`}>
                            {cachedSelectedMenuItem.isAvailable ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Scrollable Inspector Body */}
                    <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-3.5">

                      {/* Configuration Settings / Details Form */}
                      <div className="bg-zinc-50/50 border border-zinc-200/60 rounded-2xl p-4 space-y-3.5">
                        <div className="flex justify-between items-center">
                          <p className="text-[8.5px] tracking-[0.25em] text-zinc-450 uppercase font-bold">Item Details & Options</p>
                          <button
                            type="button"
                            onClick={() => setIsEditingMenu(!isEditingMenu)}
                            className="text-[8px] font-bold text-zinc-800 hover:text-zinc-950 uppercase tracking-widest flex items-center gap-1 bg-white border border-zinc-200 rounded px-2 py-0.5 hover:bg-zinc-100 transition-all shadow-sm cursor-pointer"
                          >
                            <Edit2 size={8} />
                            <span>{isEditingMenu ? 'Cancel' : 'Edit'}</span>
                          </button>
                        </div>

                        {isEditingMenu ? (
                          <form onSubmit={handleUpdateMenuItem} className="space-y-3.5">
                            <div className="flex flex-col gap-1">
                              <label className="text-[8px] font-bold uppercase tracking-wider text-zinc-450">Item Name</label>
                              <input
                                type="text"
                                className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-800"
                                value={editMenuName}
                                onChange={e => setEditMenuName(e.target.value)}
                                required
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3.5">
                              <div className="flex flex-col gap-1">
                                <div className="flex justify-between items-center">
                                  <label className="text-[8px] font-bold uppercase tracking-wider text-zinc-450">Category</label>
                                  <button type="button" className="text-[7.5px] text-zinc-450 hover:text-zinc-800 font-bold uppercase tracking-wider flex items-center gap-0.5" onClick={openCatModal}>
                                    <Plus size={8} /> New
                                  </button>
                                </div>
                                <CustomDropdown
                                  options={categories.map(c => ({ value: c.name, label: c.name }))}
                                  value={editMenuCategory}
                                  onChange={val => setEditMenuCategory(val)}
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="text-[8px] font-bold uppercase tracking-wider text-zinc-450">Price (₹)</label>
                                <input
                                  type="number"
                                  className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-800"
                                  value={editMenuPrice}
                                  onChange={e => setEditMenuPrice(e.target.value)}
                                  required
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="text-[8px] font-bold uppercase tracking-wider text-zinc-450">Description (Optional)</label>
                              <input
                                type="text"
                                className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-800"
                                value={editMenuDescription}
                                onChange={e => setEditMenuDescription(e.target.value)}
                              />
                            </div>

                            <div className="flex items-center gap-4 py-2 border-t border-b border-zinc-150/40">
                              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={editMenuIsVeg}
                                  onChange={e => setEditMenuIsVeg(e.target.checked)}
                                  className="table-checkbox"
                                />
                                <span className="text-[8.5px] font-bold uppercase tracking-wider text-zinc-500">Veg</span>
                              </label>

                              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={editMenuIsAvailable}
                                  onChange={e => setEditMenuIsAvailable(e.target.checked)}
                                  className="table-checkbox"
                                />
                                <span className="text-[8.5px] font-bold uppercase tracking-wider text-zinc-500">Available</span>
                              </label>
                            </div>

                            <button
                              type="submit"
                              disabled={menuSubmitting}
                              className="w-full py-2 bg-zinc-900 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all cursor-pointer"
                            >
                              {menuSubmitting ? 'Saving...' : 'Save Settings'}
                            </button>
                          </form>
                        ) : (
                          <div className="grid grid-cols-2 gap-2.5">
                            <div className="flex items-center gap-2 p-2 bg-white border border-zinc-200/40 rounded-xl">
                              <Utensils size={11} className="text-zinc-400 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Price</span>
                                <span className="text-[9px] font-bold text-zinc-800 block mt-0.5">₹{cachedSelectedMenuItem.price}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 p-2 bg-white border border-zinc-200/40 rounded-xl">
                              <Layers size={11} className="text-zinc-400 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Category</span>
                                <span className="text-[9px] font-bold text-zinc-800 truncate block mt-0.5" title={cachedSelectedMenuItem.category}>{cachedSelectedMenuItem.category}</span>
                              </div>
                            </div>
                            <div className="flex items-start gap-2 p-2 bg-white border border-zinc-200/40 rounded-xl col-span-2">
                              <Info size={11} className="text-zinc-400 shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1">
                                <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider block leading-none">Description</span>
                                <span className="text-[9px] font-medium text-zinc-650 block mt-0.5 leading-normal">
                                  {cachedSelectedMenuItem.description || 'No description logged.'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Recipe Ingredient Mapper */}
                      <div className="bg-zinc-50 border border-zinc-200/50 rounded-2xl p-4 flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                          <p className="text-[8.5px] tracking-[0.25em] text-zinc-450 uppercase font-bold">Recipe Ingredients</p>
                          <span className="text-[8px] font-mono text-zinc-400 font-bold bg-white border border-zinc-200 px-2 py-0.5 rounded shadow-sm">
                            {(cachedSelectedMenuItem.ingredients || []).length} items
                          </span>
                        </div>

                        {/* Ingredients Mapped list */}
                        {(!cachedSelectedMenuItem.ingredients || cachedSelectedMenuItem.ingredients.length === 0) ? (
                          <div className="recipe-empty-hint">
                            No ingredients mapped. Link raw items below.
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
                            {cachedSelectedMenuItem.ingredients.map(ing => {
                              const raw = rawItems.find(r => r._id === ing.rawItemId);
                              const name = raw ? raw.name : 'Unknown Ingredient';
                              const unit = raw ? raw.unit : '';
                              return (
                                <div key={ing.rawItemId} className="flex justify-between items-center p-2.5 bg-white border border-zinc-150 rounded-xl">
                                  <div>
                                    <p className="text-[10px] font-bold text-zinc-800 leading-tight">{name}</p>
                                    <p className="text-[8.5px] text-zinc-400 font-mono mt-0.5">
                                      Required: {ing.quantity} {unit}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveIngredientFromRecipe(ing.rawItemId)}
                                    disabled={recipeSubmitting}
                                    className="py-1 px-2 rounded hover:bg-rose-50 text-rose-600 hover:border-rose-200 border border-transparent text-[8px] font-bold uppercase tracking-wider transition-all"
                                  >
                                    Remove
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {/* Double-Column Inspector Graph & Diagnostics Hub */}
                        {orderFrequencyData.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch mt-1 mb-2">
                            {/* Left Column: Graph */}
                            <div className="flex min-w-0">
                              <OrderFrequencyGraph data={orderFrequencyData} />
                            </div>

                            {/* Right Column: Deep Product Analytics */}
                            <div className="bg-white  rounded-2xl p-4 flex flex-col justify-between  min-w-0">
                              {/* Header */}


                              {/* Funnel Metrics */}
                              <div className="grid grid-cols-3 gap-2.5 my-3">
                                <video 
                                  src="/n0-data.mp4" 
                                  autoPlay
                                  loop 
                                  muted 
                                  playsInline
                                  className="col-span-3 w-full h-[155px] rounded-xl "
                                />
                              </div>

                            </div>
                          </div>
                        )}

                        {/* Add ingredient inline form */}
                        <form onSubmit={handleAddIngredientToRecipe} className="recipe-editor-wrap">
                          <p className="text-zinc-500 font-bold uppercase tracking-widest text-[8px] mb-2.5">
                            Map new ingredient
                          </p>

                          <div className="flex gap-2 items-stretch">
                            <div className="flex-1 min-w-0">
                              {rawItems.length === 0 ? (
                                <span className="text-[9px] text-amber-600 font-bold block mt-1">No raw items registered.</span>
                              ) : (
                                <CustomDropdown
                                  options={rawItems.map(raw => {
                                    const exists = cachedSelectedMenuItem.ingredients?.some(ing => ing.rawItemId === raw._id);
                                    return {
                                      value: raw._id,
                                      label: `${raw.name} (${raw.unit})${exists ? ' - Mapped' : ''}`,
                                      disabled: exists
                                    };
                                  })}
                                  value={newIngredientId}
                                  onChange={val => setNewIngredientId(val)}
                                  placeholder="Select ingredient"
                                  searchable={true}
                                />
                              )}
                            </div>
                            <div className="w-20">
                              <input
                                className="w-full h-full bg-white border border-zinc-200 rounded-lg px-2 text-xs focus:outline-none focus:border-zinc-900 transition-all font-mono"
                                type="number"
                                step="0.001"
                                required
                                placeholder="Qty"
                                value={newIngredientQty}
                                onChange={e => setNewIngredientQty(e.target.value)}
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={recipeSubmitting || rawItems.length === 0 || !newIngredientId}
                              className="px-3 bg-zinc-900 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all shrink-0"
                            >
                              Add
                            </button>
                          </div>
                        </form>
                      </div>

                    </div>

                    {/* Inspector Footer Delete button */}
                    <div className="shrink-0 pt-3 border-t border-zinc-150/40 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleDeleteMenu(cachedSelectedMenuItem._id)}
                        disabled={deletingId === cachedSelectedMenuItem._id}
                        className="w-full py-2 bg-rose-50/50 hover:bg-rose-600 hover:text-white border border-rose-200 text-rose-600 text-[8.5px] font-bold uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Trash2 size={11} />
                        <span>{deletingId === cachedSelectedMenuItem._id ? 'Deleting...' : 'Delete Menu Item'}</span>
                      </button>
                    </div>

                  </div>
                )}
              </div>
            </>
          )}

          {/* ───────────────── TABLES TAB PANELS ───────────────── */}
          {activeTab === 'tables' && (
            <>
              {/* Layer 1: Table Operations Hub Dashboard */}
              <div className={`menu-panel ${(!selectedTableId && !isRegisteringTable) ? 'active' : ''}`}>
                <div className="flex flex-col h-full justify-between gap-5">
                  <div>
                    <h2 className="text-base font-black uppercase tracking-wide text-zinc-900 mb-1">Seating Operations Hub</h2>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-5">Command center details for table layouts, capacity, & QR status</p>

                    {/* Stats Dial and metrics row */}
                    <div className="flex items-center gap-6 p-4 bg-zinc-50 border border-zinc-200/50 rounded-2xl mb-5 shadow-inner">
                      <div className="relative w-[90px] h-[90px] shrink-0">
                        <svg width="90" height="90">
                          <circle
                            stroke="#e4e4e7"
                            fill="transparent"
                            strokeWidth={6}
                            r={39}
                            cx={45}
                            cy={45}
                          />
                          <circle
                            stroke={tableHealthColor}
                            fill="transparent"
                            strokeWidth={6}
                            strokeDasharray={245}
                            style={{ strokeDashoffset: tableStrokeDashoffset }}
                            strokeLinecap="round"
                            r={39}
                            cx={45}
                            cy={45}
                            className="radial-gauge-svg"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                          <span className="text-[15px] font-black text-zinc-900 leading-none">{tableGroupSeatingPercentage}%</span>
                          <span className="text-[7px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">Group Seats</span>
                        </div>
                      </div>

                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between p-1">
                          <span className="text-[8.5px] font-bold text-zinc-700 bg-white border border-zinc-200 px-2 py-0.5 rounded-full uppercase tracking-wider">Total Tables</span>
                          <span className="text-xs font-mono font-bold text-zinc-800">{tables.length}</span>
                        </div>
                        <div className="flex items-center justify-between p-1">
                          <span className="text-[8.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">Group (&ge;4)</span>
                          <span className="text-xs font-mono font-bold text-zinc-800">{groupTablesCount}</span>
                        </div>
                        <div className="flex items-center justify-between p-1">
                          <span className="text-[8.5px] font-bold text-amber-700 bg-amber-50 border border-amber-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">Couple (&lt;4)</span>
                          <span className="text-xs font-mono font-bold text-zinc-800">{coupleTablesCount}</span>
                        </div>
                      </div>
                    </div>

                    {/* Pathways */}
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="flex flex-col justify-between items-center p-4 bg-white border border-zinc-200/50 rounded-2xl shadow-sm text-center gap-3 select-none">
                        <div className="select-card-illustration flex flex-col gap-1.5 p-2.5 bg-zinc-50 border border-zinc-150 rounded-xl w-full">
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
                        <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Inspect Table Info</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsRegisteringTable(true)}
                        className="flex flex-col justify-center items-center p-4 bg-white border border-dashed border-zinc-200 hover:border-zinc-500 rounded-2xl shadow-sm text-center gap-3 cursor-pointer group transition-all"
                      >
                        <div className="w-10 h-10 rounded-full bg-zinc-50 group-hover:bg-zinc-900 border border-zinc-200 group-hover:border-zinc-900 flex items-center justify-center text-zinc-655 group-hover:text-white transition-all shadow-sm">
                          <Plus size={16} strokeWidth={2.5} />
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 group-hover:text-zinc-900 transition-colors">Add Seating Table</span>
                      </button>
                    </div>

                    {/* Attention Required List */}
                    <div className="mt-6 space-y-3">
                      <p className="text-[9px] tracking-[0.25em] text-zinc-455 uppercase font-bold">Attention Required</p>
                      {zonelessTables.length > 0 ? (
                        <div className="max-h-[200px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                          {zonelessTables.map(t => (
                            <div
                              key={t._id}
                              onClick={() => {
                                setSelectedTableId(t._id);
                              }}
                              className="p-3 bg-rose-50/40 border border-rose-100 hover:border-rose-300 rounded-xl flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01] shadow-sm"
                            >
                              <div className="min-w-0 flex-1 pr-3">
                                <span className="text-xs font-bold text-rose-955 block truncate">Table {t.tableNumber}</span>
                                <span className="text-[8px] text-rose-500 font-bold uppercase tracking-wider block mt-0.5">{t.seatingCapacity} Seats Capacity</span>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-[8.5px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">No Zone</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 rounded-2xl bg-emerald-50/30 border border-emerald-100/60 flex items-center gap-3.5 shadow-sm">
                          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-sm">
                            <Check size={16} strokeWidth={3} />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-emerald-950 uppercase tracking-wide">All Tables Configured</p>
                            <p className="text-[8.5px] text-emerald-600 font-semibold mt-0.5">All tables are properly assigned to floor zones.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Floor overview stats */}
                  <div className="pt-4 border-t border-zinc-150/50 space-y-3">
                    <p className="text-[9px] tracking-[0.25em] text-zinc-455 uppercase font-bold">Floor Statistics Overview</p>
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="p-3.5 bg-zinc-50/50 border border-zinc-200/60 rounded-xl">
                        <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Total Seating Capacity</span>
                        <span className="text-base font-black text-zinc-900 block mt-1">{totalSeatingCapacity} seats</span>
                      </div>
                      <div className="p-3.5 bg-zinc-50/50 border border-zinc-200/60 rounded-xl">
                        <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-wider block">Average Seats/Table</span>
                        <span className="text-base font-black text-zinc-900 block mt-1">{averageSeatingCapacity} seats</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Layer 2: Add Seating Table Form Panel */}
              <div className={`menu-panel ${(!selectedTableId && isRegisteringTable) ? 'active' : ''}`}>
                <div className="flex flex-col h-full justify-between gap-6">
                  <div>
                    <div className="flex justify-between items-center mb-4 border-b border-zinc-150/40 pb-3.5">
                      <div>
                        <h2 className="text-base font-black uppercase tracking-wide text-zinc-900">Add Table Seating</h2>
                        <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest font-sans">Setup physical floor table</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsRegisteringTable(false)}
                        className="py-1 px-2.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-900 text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                      >
                        <X size={10} />
                        <span>Cancel</span>
                      </button>
                    </div>

                    <form onSubmit={handleAddTable} className="space-y-4">

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Table Number / ID</label>
                        <input
                          className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-850"
                          type="text"
                          placeholder="e.g. 1, 2, VIP-1..."
                          required
                          value={tableData.tableNumber}
                          onChange={e => setTableData({ ...tableData, tableNumber: e.target.value })}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Seating Capacity</label>
                          <input
                            className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-850"
                            type="number"
                            required
                            min="1"
                            placeholder="e.g. 4"
                            value={tableData.seatingCapacity}
                            onChange={e => setTableData({ ...tableData, seatingCapacity: e.target.value })}
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Zone Name (Optional)</label>
                          <input
                            className="bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-850"
                            type="text"
                            placeholder="e.g. Premium Terrace"
                            value={tableData.zoneName}
                            onChange={e => setTableData({ ...tableData, zoneName: e.target.value })}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-zinc-900 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all"
                        disabled={tableSubmitting}
                      >
                        {tableSubmitting ? 'Registering...' : 'Add Table'}
                      </button>

                      {tableSuccess && (
                        <span className="text-[9px] text-emerald-600 font-bold block text-center mt-2 flex items-center justify-center gap-1">
                          <Check size={11} className="animate-bounce" /> Table registered successfully.
                        </span>
                      )}

                    </form>
                  </div>
                </div>
              </div>

              {/* Layer 3: Seating Table Detailed Selection Inspector Panel */}
              <div className={`menu-panel ${selectedTableId ? 'active' : ''}`}>
                {cachedSelectedTable && (
                  <div className="flex flex-col h-full justify-between overflow-hidden">

                    {/* Header */}
                    <div className="shrink-0 mb-3.5">
                      <div className="flex justify-between items-center mb-3">
                        <button
                          className="py-1 px-2.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-900 text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                          onClick={() => setSelectedTableId(null)}
                        >
                          ← Dashboard
                        </button>
                        <button
                          className="p-1.5 rounded bg-zinc-50 border border-zinc-200 hover:bg-zinc-150 text-zinc-500 hover:text-zinc-800 transition-all flex items-center justify-center shadow-sm"
                          onClick={() => setSelectedTableId(null)}
                        >
                          <X size={12} />
                        </button>
                      </div>

                      <div className="flex justify-between items-center gap-4 pb-3 border-b border-zinc-150/40">
                        <div className="min-w-0 flex-1">
                          <h2 className="text-base font-black uppercase tracking-wide text-zinc-900 leading-tight truncate">
                            Table {cachedSelectedTable.tableNumber}
                          </h2>
                          <p className="text-[8.5px] text-zinc-400 mt-0.5 uppercase tracking-widest font-bold">
                            Zone: {cachedSelectedTable.zoneName || 'Unassigned'}
                          </p>
                        </div>
                        <div className="shrink-0">
                          {cachedSelectedTable.zoneName ? (
                            <span className="text-[8px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded uppercase tracking-wider">Configured</span>
                          ) : (
                            <span className="text-[8px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">Needs Zone</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Scrollable Inspector Body */}
                    <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-3.5">

                      {/* Configuration details / edit forms */}
                      <div className="bg-zinc-50/50 border border-zinc-200/60 rounded-2xl p-4 space-y-3.5">
                        <div className="flex justify-between items-center">
                          <p className="text-[8.5px] tracking-[0.25em] text-zinc-455 uppercase font-bold">Configure Table settings</p>
                          <button
                            type="button"
                            onClick={() => setIsEditingTable(!isEditingTable)}
                            className="text-[8px] font-bold text-zinc-800 hover:text-zinc-955 uppercase tracking-widest flex items-center gap-1 bg-white border border-zinc-200 rounded px-2 py-0.5 hover:bg-zinc-100 transition-all shadow-sm cursor-pointer"
                          >
                            <Edit2 size={8} />
                            <span>{isEditingTable ? 'Cancel' : 'Edit'}</span>
                          </button>
                        </div>

                        {isEditingTable ? (
                          <form onSubmit={handleUpdateTable} className="space-y-3.5">
                            <div className="flex flex-col gap-1">
                              <label className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">Table Number</label>
                              <input
                                type="text"
                                className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-800"
                                value={editTableNumber}
                                onChange={e => setEditTableNumber(e.target.value)}
                                required
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3.5">
                              <div className="flex flex-col gap-1">
                                <label className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">Seating Capacity</label>
                                <input
                                  type="number"
                                  className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-800"
                                  value={editTableCapacity}
                                  onChange={e => setEditTableCapacity(e.target.value)}
                                  required
                                  min="1"
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">Zone Name</label>
                                <input
                                  type="text"
                                  className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-900 transition-all text-zinc-800"
                                  value={editTableZoneName}
                                  placeholder="e.g. VIP Area"
                                  onChange={e => setEditTableZoneName(e.target.value)}
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={tableSubmitting}
                              className="w-full py-2 bg-zinc-900 text-white rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all cursor-pointer"
                            >
                              {tableSubmitting ? 'Saving...' : 'Save Settings'}
                            </button>
                          </form>
                        ) : (
                          <div className="grid grid-cols-3 gap-2.5">
                            <div className="bg-white border border-zinc-200/50 p-2.5 rounded-xl text-center">
                              <span className="text-[7.5px] text-zinc-400 font-bold uppercase tracking-wider block">Table ID</span>
                              <span className="text-[10px] font-mono font-bold text-zinc-800 mt-0.5 block">#{cachedSelectedTable.tableNumber}</span>
                            </div>
                            <div className="bg-white border border-zinc-200/50 p-2.5 rounded-xl text-center">
                              <span className="text-[7.5px] text-zinc-400 font-bold uppercase tracking-wider block">Seats</span>
                              <span className="text-[10px] font-mono font-bold text-zinc-800 mt-0.5 block">{cachedSelectedTable.seatingCapacity}</span>
                            </div>
                            <div className="bg-white border border-zinc-200/50 p-2.5 rounded-xl text-center">
                              <span className="text-[7.5px] text-zinc-400 font-bold uppercase tracking-wider block">Zone</span>
                              <span className="text-[8.5px] font-bold text-zinc-800 mt-0.5 block truncate" title={cachedSelectedTable.zoneName || 'No zone'}>
                                {cachedSelectedTable.zoneName || 'No zone'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* QR code print visual console */}
                      <div className="bg-zinc-50 border border-zinc-200/50 rounded-2xl p-4 flex flex-col items-center gap-3">
                        <div className="flex justify-between items-center w-full">
                          <p className="text-[8.5px] tracking-[0.25em] text-zinc-455 uppercase font-bold">QR seating link</p>
                          <button
                            type="button"
                            onClick={() => {
                              const qrUrl = qrCodes[cachedSelectedTable.tableNumber];
                              if (qrUrl) {
                                const link = document.createElement('a');
                                link.href = qrUrl;
                                const num = cachedSelectedTable.tableNumber.toLowerCase().replace('table', '').trim();
                                link.download = `table${num}.png`;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }
                            }}
                            className="text-[8px] font-bold text-zinc-800 hover:text-zinc-950 uppercase tracking-widest flex items-center gap-1 bg-white border border-zinc-200 rounded px-2.5 py-1 hover:bg-zinc-100 transition-all shadow-sm cursor-pointer"
                          >
                            <Download size={9} />
                            <span>Download QR</span>
                          </button>
                        </div>

                        <div 
                          className="bg-white p-3 border border-zinc-150 rounded-2xl shadow-inner mt-1 cursor-pointer hover:bg-zinc-50 transition-colors"
                          title="Click to download QR code"
                          onClick={() => {
                            const qrUrl = qrCodes[cachedSelectedTable.tableNumber];
                            if (qrUrl) {
                              const link = document.createElement('a');
                              link.href = qrUrl;
                              const num = cachedSelectedTable.tableNumber.toLowerCase().replace('table', '').trim();
                              link.download = `table${num}.png`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }
                          }}
                        >
                          {qrCodes[cachedSelectedTable.tableNumber] ? (
                            <img
                              src={qrCodes[cachedSelectedTable.tableNumber]}
                              alt={`QR Table ${cachedSelectedTable.tableNumber}`}
                              className="w-32 h-32 block select-none"
                            />
                          ) : (
                            <div className="w-32 h-32 flex items-center justify-center">
                              <div className="w-5 h-5 border-2 border-t-transparent border-zinc-900 rounded-full animate-spin"></div>
                            </div>
                          )}
                        </div>

                        <div className="text-[8.5px] text-zinc-400 font-mono text-center font-bold tracking-tight mt-1 select-all">
                          Order/in/m/{cachedSelectedTable.tableNumber}
                        </div>
                      </div>

                    </div>

                    {/* Inspector Footer Delete button */}
                    <div className="shrink-0 pt-3 border-t border-zinc-150/40 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleDeleteTable(cachedSelectedTable._id)}
                        disabled={deletingId === cachedSelectedTable._id}
                        className="w-full py-2 bg-rose-50/50 hover:bg-rose-600 hover:text-white border border-rose-200 text-rose-600 text-[8.5px] font-bold uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Trash2 size={11} />
                        <span>{deletingId === cachedSelectedTable._id ? 'Deleting...' : 'Delete Seating Table'}</span>
                      </button>
                    </div>

                  </div>
                )}
              </div>
            </>
          )}

        </div>

      </div>

      {/* ─── MODAL OVERLAYS: Category management modal portal ─── */}
      {catModalOpen && (
        <div className="mgmt-modal-overlay" onClick={closeCatModal}>
          <div className="mgmt-modal" onClick={e => e.stopPropagation()}>
            <div className="mgmt-modal-header">
              <h3 className="mgmt-modal-title">Add Category</h3>
              <button className="mgmt-modal-close" onClick={closeCatModal} aria-label="Close">✕</button>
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
                {catError && <span className="mgmt-field-error block mt-1">{catError}</span>}
              </div>
              <div className="mgmt-modal-footer">
                <button type="button" className="bg-zinc-50 border border-zinc-200 text-zinc-650 text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-md hover:bg-zinc-100 transition-all" onClick={closeCatModal}>
                  Cancel
                </button>
                <button type="submit" className="bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-md hover:bg-zinc-800 transition-all" disabled={catAdding || !newCatName.trim()}>
                  {catAdding ? 'Adding...' : 'Add'}
                </button>
              </div>
            </form>

            {categories.length > 0 && (
              <div className="mgmt-modal-existing">
                <p className="mgmt-modal-existing-label">Existing categories</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {categories.map(c => (
                    <span key={c._id} className="text-[10px] text-zinc-500 bg-zinc-50 border border-zinc-200/80 px-2.5 py-1 rounded-md font-bold">{c.name}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── MODAL OVERLAYS: Printable table QR ─── */}
      {selectedQrTable && (
        <div className="mgmt-modal-overlay" onClick={() => setSelectedQrTable(null)}>
          <div className="mgmt-modal max-w-sm text-center items-center p-6 gap-6" onClick={e => e.stopPropagation()}>
            <div className="mgmt-modal-header w-full">
              <h3 className="mgmt-modal-title">Table QR Code</h3>
              <button className="mgmt-modal-close" onClick={() => setSelectedQrTable(null)} aria-label="Close">✕</button>
            </div>

            <div id="table-qr-print-card" className="bg-white text-black p-8 rounded-2xl flex flex-col items-center gap-4 w-full shadow-2xl border border-zinc-100">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500">Magnet Club & Restro</p>
              <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-900 -mt-1">Table {selectedQrTable.tableNumber}</h2>
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 mt-2">
                {qrCodes[selectedQrTable.tableNumber] ? (
                  <img src={qrCodes[selectedQrTable.tableNumber]} alt={`QR Code Table ${selectedQrTable.tableNumber}`} className="w-48 h-48 block" />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-xs text-zinc-400 font-bold">Generating...</div>
                )}
              </div>
              <div className="text-center mt-2">
                <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Scan To Order</p>
                <p className="text-[8px] font-bold text-zinc-400 mt-2 font-mono uppercase tracking-tight">Order/in/m/{selectedQrTable.tableNumber}</p>
              </div>
            </div>

            <div className="flex gap-3 w-full mt-2">
              <button type="button" className="bg-zinc-50 border border-zinc-200 text-zinc-650 text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-md hover:bg-zinc-100 flex-1" onClick={() => setSelectedQrTable(null)}>
                Close
              </button>
              <button
                type="button"
                className="bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-md hover:bg-zinc-800 flex-1 flex items-center justify-center gap-1.5"
                onClick={() => {
                  const printWindow = window.open("", "_blank");
                  printWindow.document.write(`
                    <html>
                      <head>
                        <title>Print QR - Table ${selectedQrTable.tableNumber}</title>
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
                          <h2>Table ${selectedQrTable.tableNumber}</h2>
                          <img src="${qrCodes[selectedQrTable.tableNumber]}" />
                          <div class="tag">Scan To Order</div>
                          <div class="link">Order/in/m/${selectedQrTable.tableNumber}</div>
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
