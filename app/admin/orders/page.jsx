"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { 
  Printer, 
  Check, 
  Clock, 
  Search, 
  RefreshCcw, 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  ChefHat, 
  Receipt, 
  ShoppingBag, 
  Coins, 
  TrendingUp, 
  CheckCircle2, 
  Clock3, 
  User, 
  Phone,
  Layers,
  Sparkles,
  QrCode,
  Plus,
  X
} from "lucide-react";
import "./Orders.css";

const formatTableDisplay = (tableVal) => {
  if (!tableVal) return "";
  const valStr = String(tableVal).trim();
  if (/^table\b/i.test(valStr)) {
    return valStr.charAt(0).toUpperCase() + valStr.slice(1);
  }
  return `Table ${valStr}`;
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("active"); // active, completed, all
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Administrative order placement states
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orderingTable, setOrderingTable] = useState(null);
  const [adminCart, setAdminCart] = useState([]);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [menuSearchTerm, setMenuSearchTerm] = useState('');
  
  // Kitchen checklist local state cache
  const [checkedItems, setCheckedItems] = useState({});
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [updatingId, setUpdatingId] = useState(null);
  const [animatingCompletedId, setAnimatingCompletedId] = useState(null);

  const prevOrdersCountRef = useRef(0);
  const categoriesRef = useRef(null);

  // Click outside categories grid collapses active dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setExpandedCategory(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  // Cached states to support smooth 1.2s exit animations
  const [cachedOrder, setCachedOrder] = useState(null);
  const [cachedOrderingTable, setCachedOrderingTable] = useState(null);

  // Fetch orders from REST API
  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Fetch tables and menu data for admin order placement
  const fetchMenuData = async () => {
    try {
      const [tablesRes, menuRes, catsRes] = await Promise.all([
        fetch('/api/tables').then(r => r.json()),
        fetch('/api/menu?all=true').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
      ]);
      if (tablesRes.success) setTables(tablesRes.data);
      if (menuRes.success) setMenuItems(menuRes.data);
      if (catsRes.success) {
        const sortedCats = [...catsRes.data].sort((a, b) => a.name.localeCompare(b.name));
        setCategories(sortedCats);
        // Collapsed by default
      }
    } catch (e) {
      console.error("Error fetching admin menu data:", e);
    }
  };

  // Poll database every 4 seconds to silently retrieve new data without forcing reload
  useEffect(() => {
    fetchOrders(); // Initial full load
    fetchMenuData(); // Load seating and menu items for admin placement

    const interval = setInterval(() => {
      fetchOrders(true); // Silent background fetch (no loading spinners)
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // Update current time every 10 seconds for live counters
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  // Professional Double-Chime notification for new pending orders
  const playChimeSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.type = "sine";
      // E5 (659.25Hz) transitioning to G5 (783.99Hz)
      osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
      osc1.frequency.setValueAtTime(783.99, ctx.currentTime + 0.12);
      
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(659.25 * 1.5, ctx.currentTime);
      osc2.frequency.setValueAtTime(783.99 * 1.5, ctx.currentTime + 0.12);
      
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.55);
      osc2.stop(ctx.currentTime + 0.55);
    } catch (e) {
      console.log("Audio chime failed to play:", e);
    }
  };

  // Trigger audio alert when new orders arrive
  useEffect(() => {
    if (!loading && orders.length > 0) {
      const activePendingOrders = orders.filter(
        o => o.status === "pending" || o.status === "received"
      );
      
      if (activePendingOrders.length > prevOrdersCountRef.current) {
        if (prevOrdersCountRef.current > 0 && soundEnabled) {
          playChimeSound();
        }
      }
      prevOrdersCountRef.current = activePendingOrders.length;
    }
  }, [orders, loading, soundEnabled]);

  // Update order status via REST PATCH endpoint
  const updateStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        if (newStatus === "completed") {
          // Play checkmark animation inside the detail panel
          setAnimatingCompletedId(orderId);
          
          // Auto-select the next active order in the background
          const activeOrders = orders.filter(
            o => o.status !== "completed" && o._id !== orderId
          );
          let nextSelectedId = null;
          if (activeOrders.length > 0) {
            nextSelectedId = activeOrders[0]._id;
          }
          
          // Wait 1.3 seconds for the satisfying animation to finish
          setTimeout(() => {
            setOrders(orders.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
            setSelectedOrderId(nextSelectedId);
            setAnimatingCompletedId(null);
          }, 1300);
        } else {
          setOrders(orders.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
        }
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  // Print Kitchen Order Ticket (KOT)
  const printKOT = (order) => {
    const printWindow = window.open("", "_blank");
    
    // Helper to format table ID (avoid duplicates like "Table Table 05")
    const formatTable = (tableId) => {
      if (!tableId) return '';
      const str = String(tableId);
      return str.toLowerCase().startsWith('table') ? str : `Table ${str}`;
    };

    // Helper to format order number (simplify "TTable 05-001" to "T05-001")
    const formatOrderNumber = (num) => {
      if (!num) return '';
      return num.replace(/TTable\s*/i, 'T');
    };

    const formattedTableId = formatTable(order.tableId);
    const formattedOrderNumber = formatOrderNumber(order.orderNumber || order._id.slice(-6).toUpperCase());

    const content = `
      <html>
        <head>
          <title>KOT - #${formattedOrderNumber}</title>
          <style>
            @page {
              size: 80mm auto;
              margin: 0;
            }
            body { 
              font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              width: 72mm; 
              margin: 0 auto; 
              padding: 6mm 2mm; 
              background: #fff; 
              color: #000; 
              margin: 0; 
              box-sizing: border-box;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .brand {
              text-align: center;
              margin-bottom: 12px;
              border-bottom: 2px dashed #000;
              padding-bottom: 10px;
            }
            .brand-logo {
              display: inline-block;
              padding: 2px 10px;
              background: #000;
              color: #fff;
              font-size: 14px;
              font-weight: 900;
              border-radius: 4px;
              margin-bottom: 4px;
              text-align: center;
              text-transform: uppercase;
            }
            .brand-name {
              font-size: 15px;
              font-weight: 900;
              letter-spacing: 2px;
              margin: 0;
              text-transform: uppercase;
              color: #000;
            }
            .brand-sub {
              font-size: 10px;
              font-weight: 800;
              letter-spacing: 1px;
              color: #000;
              margin-top: 1px;
            }
            .metadata {
              font-size: 11px;
              border-bottom: 1.5px dashed #000;
              padding-bottom: 8px;
              margin-bottom: 12px;
            }
            .meta-row {
              display: flex;
              justify-content: space-between;
              margin: 4px 0;
            }
            .meta-row.large {
              font-size: 15px;
              margin-bottom: 6px;
            }
            .meta-label {
              font-weight: 800;
              color: #000;
            }
            .meta-value {
              font-weight: 800;
              color: #000;
            }
            .meta-value.bold {
              font-size: 16px;
              font-weight: 900;
            }
            .font-mono {
              font-family: monospace;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 10px;
            }
            .items-table th {
              font-size: 11px;
              font-weight: 900;
              letter-spacing: 1px;
              text-transform: uppercase;
              color: #000;
              border-bottom: 1.5px dashed #000;
              padding-bottom: 6px;
              text-align: left;
            }
            .items-table td {
              padding: 8px 0;
              font-size: 13px;
              font-weight: 800;
              border-bottom: 0.5px dashed #000;
              color: #000;
            }
            .item-qty {
              font-weight: 900;
              margin-right: 8px;
              display: inline-block;
              background: #000;
              color: #fff;
              border-radius: 4px;
              padding: 2px 6px;
              font-size: 12px;
            }
            .kot-notes {
              border: 1.5px solid #000;
              padding: 8px;
              margin-top: 12px;
              background: #fff;
            }
            .kot-notes strong {
              display: block;
              font-size: 10px;
              letter-spacing: 1px;
              margin-bottom: 3px;
              text-transform: uppercase;
              color: #000;
              font-weight: 900;
            }
            .kot-notes p {
              margin: 0;
              font-size: 13px;
              font-weight: 900;
              line-height: 1.4;
              color: #000;
            }
            @media print { 
              body { 
                width: 72mm; 
                margin: 0 auto; 
                padding: 6mm 2mm; 
                box-sizing: border-box;
              } 
            }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="brand">
            <div class="brand-logo">KOT</div>
            <h1 class="brand-name">Kitchen Ticket</h1>
            <div class="brand-sub">ORDER DISPATCH</div>
          </div>
          
          <div class="metadata">
            <div class="meta-row large">
              <span class="meta-label">TABLE:</span>
              <span class="meta-value bold">${formattedTableId}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">TICKET ID:</span>
              <span class="meta-value font-mono">#${formattedOrderNumber}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">TIME:</span>
              <span class="meta-value">${new Date(order.createdAt).toLocaleString()}</span>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>ITEM Description</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>
                    <span class="item-qty">${item.quantity}x</span>
                    <span class="item-name">${item.name}</span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${order.notes ? `
            <div class="kot-notes">
              <strong>SPECIAL INSTRUCTIONS</strong>
              <p>${order.notes}</p>
            </div>
          ` : ''}
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  };

  // Print Customer Invoice
  const printBill = (order) => {
    const printWindow = window.open("", "_blank");
    const subTotal = order.total;
    const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);

    // CGST & SGST @ 2.5% each
    const cgst = Math.round((subTotal * 0.025) * 100) / 100;
    const sgst = Math.round((subTotal * 0.025) * 100) / 100;
    const totalWithTax = subTotal + cgst + sgst;
    const grandTotal = Math.round(totalWithTax);
    const roundOff = Math.round((grandTotal - totalWithTax) * 100) / 100;
    const roundOffStr = roundOff >= 0 ? `+${roundOff.toFixed(2)}` : roundOff.toFixed(2);

    // Helper to format table ID (avoid duplicates like "Table Table 05")
    const formatTable = (tableId) => {
      if (!tableId) return '';
      const str = String(tableId);
      return str.toLowerCase().startsWith('table') ? str : `Table ${str}`;
    };

    // Helper to format order number (simplify "TTable 05-001" to "T05-001")
    const formatOrderNumber = (num) => {
      if (!num) return '';
      return num.replace(/TTable\s*/i, 'T');
    };

    const formattedTableId = formatTable(order.tableId);
    const formattedOrderNumber = formatOrderNumber(order.orderNumber || order._id.slice(-6).toUpperCase());

    const content = `
      <html>
        <head>
          <title>Bill - #${formattedOrderNumber}</title>
          <style>
            @page {
              size: 80mm auto;
              margin: 0;
            }
            body { 
              font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
              width: 72mm; 
              margin: 0 auto; 
              padding: 6mm 2mm; 
              background: #fff; 
              color: #000; 
              margin: 0; 
              box-sizing: border-box;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .brand {
              text-align: center;
              margin-bottom: 12px;
              border-bottom: 2px dashed #000;
              padding-bottom: 10px;
            }
            .brand-logo {
              display: block;
              width: 120px;
              height: auto;
              margin: 0 auto 8px auto;
            }
            .brand-name {
              font-size: 16px;
              font-weight: 900;
              letter-spacing: 1px;
              margin: 4px 0;
              text-transform: uppercase;
              color: #000;
            }
            .brand-address, .brand-phone, .brand-gst {
              font-size: 11px;
              margin: 3px 0;
              color: #000;
              font-weight: 700;
              line-height: 1.4;
            }
            .brand-gst {
              font-size: 12px;
              font-weight: 900;
            }
            .metadata {
              font-size: 11px;
              border-bottom: 1.5px dashed #000;
              padding-bottom: 8px;
              margin-bottom: 12px;
            }
            .meta-row {
              display: flex;
              justify-content: space-between;
              margin: 4px 0;
            }
            .meta-label {
              font-weight: 800;
              color: #000;
            }
            .meta-value {
              font-weight: 800;
              color: #000;
            }
            .meta-value.bold {
              font-size: 13px;
              font-weight: 900;
            }
            .font-mono {
              font-family: monospace;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 8px;
            }
            .items-table th {
              font-size: 11px;
              font-weight: 900;
              text-transform: uppercase;
              color: #000;
              border-top: 1.5px dashed #000;
              border-bottom: 1.5px dashed #000;
              padding: 6px 0;
            }
            .items-table td {
              padding: 6px 0;
              font-size: 12px;
              font-weight: 700;
              vertical-align: top;
              color: #000;
              border-bottom: 0.5px dashed #000;
            }
            .align-left {
              text-align: left;
            }
            .align-center {
              text-align: center;
            }
            .align-right {
              text-align: right;
            }
            .totals-section {
              border-top: 1.5px dashed #000;
              border-bottom: 1.5px dashed #000;
              padding: 8px 0;
              margin-bottom: 8px;
            }
            .grand-total-row td {
              border-top: 1.5px dashed #000;
              padding-top: 8px;
              font-weight: 900;
            }
            .receipt-footer {
              text-align: center;
              margin-top: 16px;
            }
            .payment-badge {
              display: inline-block;
              border: 2px solid #000;
              padding: 6px 16px;
              font-size: 10px;
              font-weight: 900;
              letter-spacing: 1.5px;
              margin-bottom: 10px;
              text-transform: uppercase;
              border-radius: 4px;
            }
            .thank-you {
              font-size: 12px;
              font-weight: 700;
              font-style: italic;
              margin: 6px 0 2px 0;
              color: #000;
            }
            .website {
              font-size: 11px;
              font-weight: 800;
              margin: 6px 0 2px 0;
              color: #000;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              line-height: 1.4;
            }
            @media print { 
              body { 
                width: 72mm; 
                margin: 0 auto; 
                padding: 6mm 2mm; 
                box-sizing: border-box;
              } 
            }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="brand">
            <img class="brand-logo" src="${window.location.origin}/of_logo-modified.png" alt="Logo" />
            <h1 class="brand-name">Magnet Club & Restro</h1>
            <p class="brand-address">Boring Road, GV Mall Upper Ground Floor, Patna - 800001</p>
            <p class="brand-phone">Ph No: (+91)9241221332</p>
            <p class="brand-gst">GSTIN: 10CKJPD4763L1Z6</p>
          </div>
          
          <div class="metadata">
            <div class="meta-row">
              <span class="meta-label">Date:</span>
              <span class="meta-value">${new Date(order.createdAt).toLocaleDateString('en-GB')} ${new Date(order.createdAt).toLocaleTimeString('en-US', {hour12: false, hour: '2-digit', minute:'2-digit'})}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Dine In:</span>
              <span class="meta-value bold">${formattedTableId}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Bill No.:</span>
              <span class="meta-value font-mono">${formattedOrderNumber}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Cashier:</span>
              <span class="meta-value">Admin</span>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th class="align-left" style="width: 8%;">No.</th>
                <th class="align-left" style="width: 42%;">Item</th>
                <th class="align-center" style="width: 12%;">Qty.</th>
                <th class="align-right" style="width: 18%;">Price</th>
                <th class="align-right" style="width: 20%;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map((item, idx) => `
                <tr>
                  <td class="align-left">${idx + 1}</td>
                  <td class="align-left">${item.name}</td>
                  <td class="align-center">${item.quantity}</td>
                  <td class="align-right">${item.price.toFixed(2)}</td>
                  <td class="align-right font-mono">${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals-section">
            <table style="width: 100%; border-collapse: collapse; font-size: 12px; color: #000; font-weight: 700;">
              <tr>
                <td style="text-align: left; font-weight: 800; padding: 3px 0;">Total Qty: ${totalQty}</td>
                <td style="text-align: right; width: 45%; padding: 3px 0;">Sub Total</td>
                <td style="text-align: right; width: 25%; padding: 3px 0;" class="font-mono">₹${subTotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td></td>
                <td style="text-align: right; padding: 3px 0;">CGST (2.5%)</td>
                <td style="text-align: right; padding: 3px 0;" class="font-mono">₹${cgst.toFixed(2)}</td>
              </tr>
              <tr>
                <td></td>
                <td style="text-align: right; padding: 3px 0;">SGST (2.5%)</td>
                <td style="text-align: right; padding: 3px 0;" class="font-mono">₹${sgst.toFixed(2)}</td>
              </tr>
              <tr style="font-size: 11px;">
                <td></td>
                <td style="text-align: right; padding: 3px 0;">Round off</td>
                <td style="text-align: right; padding: 3px 0;" class="font-mono">${roundOffStr}</td>
              </tr>
              <tr class="grand-total-row">
                <td colspan="2" style="text-align: right; font-weight: 900; font-size: 15px; padding-top: 8px; border-top: 1.5px dashed #000;">Grand Total</td>
                <td style="text-align: right; font-weight: 900; font-size: 15px; padding-top: 8px; border-top: 1.5px dashed #000;" class="font-mono">₹${grandTotal.toFixed(2)}</td>
              </tr>
            </table>
          </div>

          <div class="receipt-footer" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; margin-top: 10px;">
            <div style="border: 1.5px solid #000; padding: 4px; background: #fff; display: inline-block;">
              <img src="${window.location.origin}/upi-qr.png" alt="UPI QR" style="width: 100px; height: 100px; display: block;" />
            </div>
            <div style="font-size: 10px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase;">SCAN & PAY VIA UPI</div>
            <div class="payment-badge" style="margin-top: 4px; margin-bottom: 6px;">
              ${order.paymentMethod === 'pay-now' ? 'PREPAID ONLINE' : order.paymentMethod === 'pay-counter' ? 'PAY AT COUNTER' : 'PAY AT TABLE'}
            </div>
            <p class="thank-you" style="margin: 4px 0 2px 0;">Thanks & Visit Again..!!</p>
            <p class="website" style="margin: 4px 0 2px 0;">Visit our website too<br/>Magnetclubandrestro.com</p>
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  };

  // Toggle checklist status
  const toggleItemChecked = (orderId, itemId, index) => {
    const key = `${orderId}-${itemId}-${index}`;
    setCheckedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Order status details metadata
  const getNextStatusInfo = (status) => {
    switch (status) {
      case "pending":
      case "received":
        return { label: "Start Cooking", status: "preparing", color: "bg-zinc-900 text-white hover:bg-zinc-800" };
      case "preparing":
        return { label: "Mark Ready to Serve", status: "ready", color: "bg-emerald-600 text-white hover:bg-emerald-500" };
      case "ready":
      case "served":
        return { label: "Complete & Archive", status: "completed", color: "bg-zinc-950 text-white hover:bg-zinc-900" };
      default:
        return null;
    }
  };

  // Helper to determine active index for timeline progress
  const getTimelineIndex = (status) => {
    if (status === "pending" || status === "received") return 0;
    if (status === "preparing") return 1;
    if (status === "ready" || status === "served") return 2;
    if (status === "completed") return 3;
    return -1;
  };

  // Filtered orders list memoization
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderNo = order.orderNumber || "";
      const matchesSearch = 
        order.customerPhone?.includes(searchTerm) || 
        order.tableId?.toString().includes(searchTerm) ||
        orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order._id.includes(searchTerm);
      
      if (activeTab === "active") return matchesSearch && order.status !== "completed" && order.status !== "cancelled";
      if (activeTab === "completed") return matchesSearch && order.status === "completed";
      return matchesSearch;
    });
  }, [orders, activeTab, searchTerm]);

  // Selected order details memoization
  const selectedOrder = useMemo(() => {
    return filteredOrders.find(o => o._id === selectedOrderId) || null;
  }, [filteredOrders, selectedOrderId]);

  // Synchronize selection with current filtered queue tab list ONLY if one was already selected
  useEffect(() => {
    if (selectedOrderId) {
      const exists = filteredOrders.some(o => o._id === selectedOrderId);
      if (!exists) {
        setSelectedOrderId(null);
      }
    }
  }, [filteredOrders, selectedOrderId]);

  // Cached states to support smooth 1.2s exit animations
  useEffect(() => {
    if (selectedOrder) {
      setCachedOrder(selectedOrder);
    }
  }, [selectedOrder]);

  useEffect(() => {
    if (orderingTable) {
      setCachedOrderingTable(orderingTable);
    }
  }, [orderingTable]);

  // Live order statistics counters
  const stats = useMemo(() => {
    const active = orders.filter(o => o.status !== "completed" && o.status !== "cancelled");
    return {
      received: active.filter(o => o.status === "pending" || o.status === "received").length,
      preparing: active.filter(o => o.status === "preparing").length,
      ready: active.filter(o => o.status === "ready" || o.status === "served").length,
      totalSalesToday: orders
        .filter(o => {
          const orderDate = new Date(o.createdAt).toDateString();
          return orderDate === new Date().toDateString() && o.status === "completed";
        })
        .reduce((sum, o) => sum + o.total, 0)
    };
  }, [orders]);

  const activeOrderByTable = (tableNum) => {
    return orders.find(o => o.tableId?.toString() === tableNum?.toString() && o.status !== 'completed' && o.status !== 'cancelled');
  };

  const handleAddToCart = (item) => {
    setAdminCart(prev => {
      const exists = prev.find(i => i.menuItemId === item._id);
      if (exists) {
        return prev.map(i => i.menuItemId === item._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { menuItemId: item._id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (itemId, delta) => {
    setAdminCart(prev => {
      const item = prev.find(i => i.menuItemId === itemId);
      if (!item) return prev;
      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        return prev.filter(i => i.menuItemId !== itemId);
      }
      return prev.map(i => i.menuItemId === itemId ? { ...i, quantity: newQty } : i);
    });
  };

  const handlePlaceAdminOrder = async () => {
    if (adminCart.length === 0 || !orderingTable) return;
    
    setUpdatingId('place-order');
    try {
      const activeOrder = activeOrderByTable(orderingTable.tableNumber);
      
      if (activeOrder) {
        // Merge items into the existing active order
        const updatedItems = [...activeOrder.items];
        
        for (const cartItem of adminCart) {
          const existingItemIndex = updatedItems.findIndex(
            item => item.menuItemId?.toString() === cartItem.menuItemId?.toString()
          );
          
          if (existingItemIndex > -1) {
            // Keep existing structure and add to quantity
            updatedItems[existingItemIndex] = {
              ...updatedItems[existingItemIndex],
              quantity: updatedItems[existingItemIndex].quantity + cartItem.quantity
            };
          } else {
            // Append as new order item
            updatedItems.push({
              menuItemId: cartItem.menuItemId,
              name: cartItem.name,
              price: Number(cartItem.price),
              quantity: cartItem.quantity
            });
          }
        }
        
        // Recalculate total for the existing order
        const newTotal = updatedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        
        const payload = {
          items: updatedItems,
          total: newTotal,
          // Reset status to 'preparing' if it was 'ready' to ensure kitchen handles new items
          status: activeOrder.status === 'ready' ? 'preparing' : activeOrder.status
        };
        
        const res = await fetch(`/api/orders/${activeOrder._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update order');
      } else {
        // Place a fresh new order
        const total = adminCart.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const payload = {
          tableId: orderingTable.tableNumber.toString(),
          items: adminCart.map(i => ({
            menuItemId: i.menuItemId,
            name: i.name,
            price: Number(i.price),
            quantity: i.quantity
          })),
          total: total,
          paymentMethod: 'pay-counter',
          notes: 'Admin placed order',
          customerPhone: '+919999999999',
        };
        
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to place order');
      }
      
      setAdminCart([]);
      setOrderingTable(null);
      await fetchOrders();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Could not process order');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center text-zinc-400 font-sans uppercase tracking-[0.2em] text-xs">
        <div className="w-8 h-8 border-t-2 border-gold rounded-full animate-spin mb-4"></div>
        <span>Retrieving live kitchen feeds...</span>
      </div>
    );
  }

  return (
    <div className="orders-mgmt-container px-4 sm:px-6 py-0 font-sans text-[var(--admin-text-primary)]">


      {/* ─── KDS Command Center Master-Detail Workspace ─── */}
      <div className="kds-grid">
        
        {/* ─── LEFT COLUMN: Master Live Orders Queue List ─── */}
        <div className="flex flex-col h-full overflow-hidden">
          {/* Filters console */}
          <div className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] p-4 rounded-t-2xl border-b-0 space-y-4">
            <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200/60">
              {["active", "completed", "all"].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all duration-200 ${
                    activeTab === tab 
                      ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50' 
                      : 'text-zinc-400 hover:text-zinc-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            
            <div className="relative">
              <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search table, sequence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-zinc-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-zinc-400 transition-all text-zinc-800 placeholder-zinc-400 shadow-sm"
              />
            </div>
          </div>

          {/* Queue List */}
          <div className="kds-queue-container bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] p-4 rounded-b-2xl flex-1 space-y-3">
            {filteredOrders.map((order) => {
              const minutesElapsed = Math.floor(
                (currentTime - new Date(order.createdAt)) / 60000
              );
              // Mark preparing/received orders delayed if prep exceeds 15 minutes
              const isDelayed = 
                (order.status === "pending" || order.status === "received" || order.status === "preparing") && 
                minutesElapsed >= 15;

              return (
                <div 
                  key={order._id}
                  onClick={() => {
                    if (selectedOrderId === order._id) {
                      setSelectedOrderId(null);
                    } else {
                      setSelectedOrderId(order._id);
                      setOrderingTable(null); // Close placement if inspector is opened
                    }
                  }}
                  className={`kds-order-card p-4 flex flex-col gap-3 relative transition-all ${
                    selectedOrderId === order._id ? 'active-selected' : ''
                  } ${isDelayed ? 'delay-warning' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                          #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                        </span>
                        {isDelayed && (
                          <span className="bg-red-50 text-red-600 border border-red-100 text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                            Delayed
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-500 block mt-1 font-medium">
                        {formatTableDisplay(order.tableId)} • {order.items.length} items
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-zinc-500 font-medium block">
                        {minutesElapsed <= 0 ? 'Just now' : `${minutesElapsed}m ago`}
                      </span>
                      <span className={`inline-block text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border mt-1.5 ${
                        order.paymentMethod === 'pay-now' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {order.paymentMethod === 'pay-now' ? 'Prepaid' : 'Pay Later'}
                      </span>
                    </div>
                  </div>

                  {/* Tiny Item Summary Preview */}
                  <p className="text-[10px] text-zinc-500 line-clamp-1 border-t border-zinc-100 pt-2 font-medium">
                    {order.items.map(i => `${i.quantity}x ${i.name}`).join(", ")}
                  </p>

                  {/* Prep Status Color Badge */}
                  <div className="flex justify-between items-center mt-1">
                    <span className={`text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${
                      (order.status === 'pending' || order.status === 'received') ? 'bg-amber-50 text-amber-700 border-amber-100' :
                      order.status === 'preparing' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                      order.status === 'completed' ? 'bg-zinc-100 text-zinc-500 border-zinc-200' :
                      'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                      {order.status === 'received' ? 'Received' : order.status}
                    </span>
                    <span className="text-xs font-bold text-zinc-800">₹{order.total}</span>
                  </div>
                </div>
              );
            })}

            {filteredOrders.length === 0 && (
              <div className="text-center py-20 text-zinc-600 text-xs italic font-medium">
                No tickets matching criteria.
              </div>
            )}
          </div>
        </div>

        {/* ─── RIGHT COLUMN: Detailed Selected Order Inspector or Seating/Ordering view ─── */}
        <div className="kds-detail-container bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-2xl relative text-[var(--admin-text-primary)]">
          
          {/* ─── 1. Seating & Table Grid View (Default Layer) ─── */}
          <div className={`kds-panel ${(!selectedOrder && !orderingTable) ? 'active' : ''}`}>
            <div className="flex flex-col h-full justify-between gap-6">
              <div>
                

                {/* Seating Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-[480px] overflow-y-auto pr-1">
                  {tables.map(table => {
                    const activeOrder = activeOrderByTable(table.tableNumber);
                    const isActive = !!activeOrder;
                    return (
                      <div 
                        key={table._id}
                        onClick={() => {
                          if (isActive) {
                            if (selectedOrderId === activeOrder._id) {
                              setOrderingTable(table);
                              setAdminCart([]);
                              setExpandedCategory(null);
                              setSelectedOrderId(null);
                            } else {
                              setSelectedOrderId(activeOrder._id);
                              setOrderingTable(null);
                            }
                          } else {
                            setOrderingTable(table);
                            setAdminCart([]);
                            setExpandedCategory(null);
                          }
                        }}
                        className={`kds-table-card ${isActive ? 'is-active' : ''}`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <div className="flex items-center gap-1.5">
                            <span className={`status-indicator ${isActive ? 'occupied' : 'idle'}`}></span>
                            <span className="text-[12px] text-zinc-900 uppercase tracking-wider font-bold">{formatTableDisplay(table.tableNumber)}</span>
                          </div>
                          <span className="text-[10px] text-zinc-400 font-medium">
                            {isActive ? 'Occupied' : 'Idle'}
                          </span>
                        </div>

                        <div className="mt-3.5 flex flex-col justify-end grow">
                          {isActive ? (
                            <div className="space-y-2">
                              <div className="flex justify-between items-baseline">
                                <span className="text-[9px] text-zinc-400 font-mono">#{activeOrder.orderNumber || activeOrder._id.slice(-6).toUpperCase()}</span>
                                <span className="text-[13px] font-bold text-zinc-800">₹{activeOrder.total}</span>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation(); // Avoid opening the order inspector
                                  setOrderingTable(table);
                                  setAdminCart([]);
                                  setExpandedCategory(null);
                                  setSelectedOrderId(null);
                                }}
                                className="w-full py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[9px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 shadow-sm mt-1"
                              >
                                <Plus size={10} strokeWidth={2.5} />
                                <span>Add Item</span>
                              </button>
                            </div>
                          ) : (
                            <div className="flex justify-between items-center text-[10px] text-zinc-400 font-medium">
                              <span>Available</span>
                              <span className="text-[10px] font-semibold text-zinc-500">{table.seatingCapacity} Seats</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {tables.length === 0 && (
                    <div className="text-center py-20 text-zinc-600 text-xs italic font-medium">
                      No tables registered in seating logs.
                    </div>
                  )}
                </div>
              </div>

              {/* Seating status counts */}
              <div className="pt-4 border-t border-[var(--admin-border)]">
                <div className="flex justify-between items-center text-[9px] text-zinc-500 font-bold uppercase tracking-wider">
                  <span>Total Tables: {tables.length}</span>
                  <span>Occupied: {tables.filter(t => activeOrderByTable(t.tableNumber)).length}</span>
                  <span>Idle: {tables.filter(t => !activeOrderByTable(t.tableNumber)).length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ─── 2. Menu Ordering Placement Interface Panel ─── */}
          <div className={`kds-panel ${orderingTable ? 'active' : ''}`} style={{ overflow: 'hidden' }}>
            {cachedOrderingTable && (
              <div className="flex flex-col h-full justify-between overflow-hidden">
                
                {/* ─── Fixed Header ─── */}
                <div className="shrink-0 mb-4">
                  <button 
                    className="text-zinc-500 hover:text-zinc-800 text-[9px] uppercase tracking-widest font-black mb-4 flex items-center gap-1.5 transition-all"
                    onClick={() => { setOrderingTable(null); setAdminCart([]); }}
                  >
                    ← Cancel Selection
                  </button>

                  <div className="flex justify-between items-center pb-4 border-b border-zinc-200">
                    <div>
                      <h2 className="text-xl font-bold uppercase tracking-wide text-[var(--admin-text-primary)]">
                        {formatTableDisplay(cachedOrderingTable.tableNumber)}
                      </h2>
                    </div>
                  </div>
                </div>

                {/* ─── Menu Search Bar ─── */}
                <div className="shrink-0 mb-4">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search menu items..."
                      value={menuSearchTerm}
                      onChange={(e) => setMenuSearchTerm(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-9 py-2.5 text-xs focus:outline-none focus:border-zinc-400 focus:bg-white transition-all text-zinc-800 placeholder-zinc-400 shadow-sm font-medium tracking-wide"
                    />
                    {menuSearchTerm && (
                      <button
                        onClick={() => setMenuSearchTerm('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* ─── Scrollable Body (Sleek Accordion Category list or Search Results) ─── */}
                <div className="flex-1 overflow-y-auto pr-1 mb-4">
                  {menuSearchTerm.trim() ? (
                    /* Search results view: flat list, no category headings */
                    <div className="border border-zinc-200/80 rounded-xl overflow-hidden bg-white shadow-sm divide-y divide-zinc-100">
                      {menuItems
                        .filter(item => {
                          const q = menuSearchTerm.trim().toLowerCase();
                          return item.name?.toLowerCase().includes(q) || 
                                 item.category?.toLowerCase().includes(q);
                        })
                        .map(item => {
                          const cartItem = adminCart.find(i => i.menuItemId === item._id);
                          return (
                            <div 
                              key={item._id} 
                              onClick={() => handleAddToCart(item)}
                              className={`p-3.5 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                                cartItem 
                                  ? 'bg-emerald-50/20 hover:bg-emerald-50/30 border-l-2 border-l-emerald-500' 
                                  : 'hover:bg-zinc-50/50 border-l-2 border-l-transparent'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[12px] font-bold text-zinc-800 uppercase tracking-tight block truncate">
                                    {item.name}
                                  </span>
                                  <span className="text-[7.5px] bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider shrink-0">
                                    {item.category}
                                  </span>
                                </div>
                                {item.description && (
                                  <p className="text-[9.5px] text-zinc-500 line-clamp-2 mt-0.5 font-normal leading-relaxed">
                                    {item.description}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-3.5 shrink-0 select-none" onClick={(e) => e.stopPropagation()}>
                                <span className="text-[11.5px] font-mono font-bold text-zinc-900">
                                  ₹{item.price}
                                </span>
                                
                                {cartItem ? (
                                  <div className="flex items-center gap-1 bg-zinc-900 text-white rounded-lg p-0.5 shadow-md">
                                    <button
                                      onClick={() => handleUpdateQuantity(item._id, -1)}
                                      className="w-5 h-5 rounded-md hover:bg-zinc-850 text-white font-bold text-xs flex items-center justify-center transition-all"
                                      title="Reduce"
                                    >
                                      -
                                    </button>
                                    <span className="px-1.5 text-[9.5px] font-black tracking-wide">
                                      {cartItem.quantity}
                                    </span>
                                    <button
                                      onClick={() => handleAddToCart(item)}
                                      className="w-5 h-5 rounded-md hover:bg-zinc-850 text-white font-bold text-xs flex items-center justify-center transition-all"
                                      title="Add more"
                                    >
                                      +
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleAddToCart(item)}
                                    className="px-3 py-1 rounded-lg border border-zinc-250 hover:border-zinc-800 text-zinc-700 hover:text-zinc-900 text-[10px] font-bold uppercase tracking-wider transition-all bg-white hover:bg-zinc-50 shadow-sm"
                                  >
                                    Add
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      {menuItems.filter(item => {
                        const q = menuSearchTerm.trim().toLowerCase();
                        return item.name?.toLowerCase().includes(q) || 
                               item.category?.toLowerCase().includes(q);
                      }).length === 0 && (
                        <div className="text-center py-12 text-zinc-500 text-[11px] italic font-medium bg-white">
                          No matching items found.
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Default Accordion View */
                    <div ref={categoriesRef} className="space-y-3 mb-6 relative">
                      {categories.map((cat) => {
                        const isExpanded = expandedCategory?.trim().toLowerCase() === cat.name?.trim().toLowerCase();
                        const categoryItems = menuItems.filter(
                          item => item.category?.trim().toLowerCase() === cat.name?.trim().toLowerCase()
                        );

                        return (
                          <div key={cat._id} className="border border-zinc-150 rounded-xl overflow-hidden bg-white shadow-sm transition-all duration-200">
                            <button
                              onClick={() => setExpandedCategory(isExpanded ? null : cat.name)}
                              className={`w-full px-4 py-3 flex items-center justify-between text-left transition-all ${
                                isExpanded 
                                  ? 'bg-zinc-50/60 border-b border-zinc-150 border-l-4 border-l-zinc-900' 
                                  : 'hover:bg-zinc-50/40 border-l-4 border-l-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="text-[12px] font-extrabold text-zinc-800 uppercase tracking-wider">{cat.name}</span>
                                <span className="text-[9px] bg-zinc-100 text-zinc-650 px-2 py-0.5 rounded-full font-bold">
                                  {categoryItems.length} {categoryItems.length === 1 ? 'item' : 'items'}
                                </span>
                              </div>
                              <span className="text-zinc-400 text-xs transition-transform duration-200">
                                {isExpanded ? '▲' : '▼'}
                              </span>
                            </button>

                            {isExpanded && (
                              <div className="divide-y divide-zinc-100 bg-white">
                                {categoryItems.map(item => {
                                  const cartItem = adminCart.find(i => i.menuItemId === item._id);
                                  return (
                                    <div 
                                      key={item._id} 
                                      onClick={() => handleAddToCart(item)}
                                      className={`p-3.5 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                                        cartItem 
                                          ? 'bg-emerald-50/20 hover:bg-emerald-50/30 border-l-2 border-l-emerald-500' 
                                          : 'hover:bg-zinc-50/50 border-l-2 border-l-transparent'
                                      }`}
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                          <span className="text-[12px] font-bold text-zinc-800 uppercase tracking-tight block truncate">
                                            {item.name}
                                          </span>
                                        </div>
                                        {item.description && (
                                          <p className="text-[9.5px] text-zinc-500 line-clamp-2 mt-0.5 font-normal leading-relaxed">
                                            {item.description}
                                          </p>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-3.5 shrink-0 select-none" onClick={(e) => e.stopPropagation()}>
                                        <span className="text-[11.5px] font-mono font-bold text-zinc-900">
                                          ₹{item.price}
                                        </span>
                                        
                                        {cartItem ? (
                                          <div className="flex items-center gap-1 bg-zinc-900 text-white rounded-lg p-0.5 shadow-md">
                                            <button
                                              onClick={() => handleUpdateQuantity(item._id, -1)}
                                              className="w-5 h-5 rounded-md hover:bg-zinc-850 text-white font-bold text-xs flex items-center justify-center transition-all"
                                              title="Reduce"
                                            >
                                              -
                                            </button>
                                            <span className="px-1.5 text-[9.5px] font-black tracking-wide">
                                              {cartItem.quantity}
                                            </span>
                                            <button
                                              onClick={() => handleAddToCart(item)}
                                              className="w-5 h-5 rounded-md hover:bg-zinc-850 text-white font-bold text-xs flex items-center justify-center transition-all"
                                              title="Add more"
                                            >
                                              +
                                            </button>
                                          </div>
                                        ) : (
                                          <button
                                            onClick={() => handleAddToCart(item)}
                                            className="px-3 py-1 rounded-lg border border-zinc-250 hover:border-zinc-800 text-zinc-700 hover:text-zinc-900 text-[10px] font-bold uppercase tracking-wider transition-all bg-white hover:bg-zinc-50 shadow-sm"
                                          >
                                            Add
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                                {categoryItems.length === 0 && (
                                  <div className="text-center py-6 text-zinc-500 text-[10px] italic font-medium">
                                    No items catalogued.
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* ─── Fixed Footer ─── */}
                {adminCart.length > 0 && (
                  <div className="shrink-0 pt-4 border-t border-zinc-200 bg-[var(--admin-bg-surface)] space-y-4">
                    {/* Horizontal Items Review Queue */}
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                      {adminCart.map(item => (
                        <div key={item.menuItemId} className="flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1 shrink-0">
                          <span className="text-[9px] font-bold text-zinc-700 truncate max-w-[80px]">
                            {item.name}
                          </span>
                          <span className="text-[8px] bg-zinc-900 text-white px-1.5 py-0.5 rounded font-bold">
                            {item.quantity}x
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Total Items</span>
                        <p className="text-xs font-bold text-[var(--admin-text-primary)] mt-0.5">{adminCart.reduce((sum, i) => sum + i.quantity, 0)} Items Selected</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Subtotal Amount</span>
                        <p className="text-lg font-black text-[var(--admin-text-primary)] mt-0.5">₹{adminCart.reduce((sum, i) => sum + i.price * i.quantity, 0)}</p>
                      </div>
                    </div>

                    <button
                      onClick={handlePlaceAdminOrder}
                      disabled={updatingId === 'place-order'}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-600/10 flex items-center justify-center gap-2"
                    >
                      {updatingId === 'place-order' ? (
                        <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                      ) : (
                        <Plus size={14} strokeWidth={2.5} />
                      )}
                      <span>
                        {cachedOrderingTable && activeOrderByTable(cachedOrderingTable.tableNumber)
                          ? 'Add to Existing Order'
                          : 'Continue & Place Order'}
                      </span>
                    </button>
                  </div>
                )}

              </div>
            )}
          </div>

          {/* ─── 3. Detailed Selected Order Inspector Panel ─── */}
          <div className={`kds-panel ${selectedOrder ? 'active' : ''}`} style={{ overflow: 'hidden' }}>
            {cachedOrder && (
              <div className="flex flex-col h-full justify-between overflow-hidden">
                
                {/* Completed drawing green tick animation */}
                {animatingCompletedId === cachedOrder._id && (
                  <div className="absolute inset-0 bg-[var(--admin-bg-surface)]/95 z-50 flex flex-col items-center justify-center rounded-2xl backdrop-blur-md transition-all duration-300">
                    <div className="success-checkmark-wrapper">
                      <svg className="checkmark-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                        <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                        <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                      </svg>
                    </div>
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600 mt-6">
                      Order Completed!
                    </p>
                    <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1.5 font-medium">
                      Loading Next Ticket...
                    </p>
                  </div>
                )}
                
                {/* ─── Fixed Header ─── */}
                <div className="shrink-0 mb-4">
                  {/* Back to tables HUD & Visual Close button */}
                  <div className="flex justify-between items-center mb-4">
                    <button 
                      className="py-1.5 px-3 rounded-lg bg-[var(--admin-bg-void)] border border-[var(--admin-border)] hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all"
                      onClick={() => setSelectedOrderId(null)}
                    >
                      ← Back to Seating Grid
                    </button>
                    <button 
                      className="p-2 rounded-lg bg-[var(--admin-bg-void)] border border-[var(--admin-border)] hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900 transition-all flex items-center justify-center"
                      onClick={() => setSelectedOrderId(null)}
                      title="Close Inspector"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-[var(--admin-border)]">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-xl font-bold uppercase tracking-wide text-[var(--admin-text-primary)]">
                          {formatTableDisplay(cachedOrder.tableId)}
                        </h2>
                        <span className="bg-zinc-100 border border-zinc-200 text-zinc-600 text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm">
                          #{cachedOrder.orderNumber || cachedOrder._id.slice(-6).toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest">
                        Received at {new Date(cachedOrder.createdAt).toLocaleTimeString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {cachedOrder.status !== "completed" && cachedOrder.status !== "cancelled" && (
                        <button 
                          onClick={() => {
                            const orderTableObj = tables.find(t => t.tableNumber?.toString() === cachedOrder.tableId?.toString());
                            if (orderTableObj) {
                              setOrderingTable(orderTableObj);
                              setAdminCart([]);
                              setExpandedCategory(null);
                              setSelectedOrderId(null);
                            }
                          }}
                          className="flex-1 sm:flex-none py-1.5 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-all text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 shadow-md shadow-emerald-600/10"
                        >
                          <Plus size={11} strokeWidth={2.5} />
                          <span>Add Item</span>
                        </button>
                      )}
                      
                      <button 
                        onClick={() => printKOT(cachedOrder)}
                        className="flex-1 sm:flex-none py-1.5 px-3.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 transition-all text-[10px] font-semibold uppercase tracking-wider text-zinc-700 flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Printer size={11} className="text-zinc-500" />
                        <span>KOT</span>
                      </button>
                      
                      <button 
                        onClick={() => printBill(cachedOrder)}
                        className="flex-1 sm:flex-none py-1.5 px-3.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 transition-all text-[10px] font-semibold uppercase tracking-wider text-zinc-700 flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Printer size={11} className="text-zinc-500" />
                        <span>Invoice</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ─── Scrollable Checklist & Progress Body ─── */}
                <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-4">
                  {/* Order Cancelled Red HUD Banner */}
                  {cachedOrder.status === "cancelled" && (
                    <div className="p-4 rounded-xl bg-red-50/50 border border-red-200 text-red-700 flex items-start gap-3 shadow-sm">
                      <AlertTriangle size={15} className="mt-0.5 shrink-0 text-red-600" />
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5">ORDER HAS BEEN CANCELLED</p>
                        <p className="text-[10px] font-medium leading-relaxed">This ticket has been marked cancelled. No further kitchen actions are required. Inform customer to talk to Frontdesk.</p>
                      </div>
                    </div>
                  )}

                  {/* Prep Timeline Stepper Progress */}
                  {cachedOrder.status !== "cancelled" && (
                    <div className="py-2">
                      <div className="stepper-container">
                        <div className="stepper-line-bg"></div>
                        <div 
                          className="stepper-line-fill" 
                          style={{ 
                            width: `calc(${(getTimelineIndex(cachedOrder.status) / 3) * 100}% - ${(getTimelineIndex(cachedOrder.status) / 3) * 32}px)` 
                          }}
                        ></div>
                        
                        {[
                          { label: "Received", desc: "Received" },
                          { label: "Preparing", desc: "Preparing" },
                          { label: "Ready", desc: "Ready" },
                          { label: "Completed", desc: "Archived" }
                        ].map((step, idx) => {
                          const currentIndex = getTimelineIndex(cachedOrder.status);
                          const isCompleted = idx < currentIndex;
                          const isActive = idx === currentIndex;
                          
                          return (
                            <div key={idx} className="flex flex-col items-center relative z-10 w-24">
                              <div className={`step-node ${isCompleted ? 'completed' : isActive ? 'active' : ''}`}>
                                {isCompleted ? <Check size={14} /> : <span className="text-[10px] font-bold">{idx + 1}</span>}
                              </div>
                              <span className={`step-label text-[8px] font-bold uppercase tracking-widest mt-2 block ${
                                isActive ? 'text-zinc-900' : isCompleted ? 'text-zinc-800' : 'text-zinc-400'
                              }`}>
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Customer Notes / Requests */}
                  {cachedOrder.notes && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-800 flex items-start gap-3 shadow-sm">
                      <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-600" />
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5 text-amber-800">Special Preparations Required</p>
                        <p className="text-[10px] font-semibold leading-relaxed text-zinc-700">"{cachedOrder.notes}"</p>
                      </div>
                    </div>
                  )}

                  {/* KITCHEN CHECKLIST ITEMS */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <p className="text-[10px] tracking-[0.2em] text-zinc-500 uppercase font-bold">Kitchen Checklist</p>
                      <span className="text-[9px] text-[var(--admin-text-secondary)] bg-[var(--admin-bg-void)] border border-[var(--admin-border)] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        Interactive
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {cachedOrder.items.map((item, idx) => {
                        const key = `${cachedOrder._id}-${item._id || item.menuItemId}-${idx}`;
                        const isItemChecked = !!checkedItems[key];

                        return (
                          <div 
                            key={idx}
                            onClick={() => toggleItemChecked(cachedOrder._id, item._id || item.menuItemId, idx)}
                            className={`chef-checkbox flex items-center gap-4 ${isItemChecked ? 'checked-item' : ''}`}
                          >
                            {/* Tactile quantity block acting as checklist toggle */}
                            {isItemChecked ? (
                              <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-900 flex items-center justify-center shrink-0 text-white font-bold transition-all">
                                <Check size={14} strokeWidth={3} />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0 text-zinc-500 font-bold text-[10px] transition-all shadow-sm">
                                {item.quantity}x
                              </div>
                            )}

                            <div className="flex-1 flex justify-between items-center">
                              <div>
                                <p className="text-xs font-bold text-[var(--admin-text-primary)] uppercase tracking-tight">
                                  {item.name}
                                </p>
                                <p className="text-[9px] text-zinc-500 font-medium mt-0.5">
                                  ₹{item.price} each
                                </p>
                              </div>
                              
                              <div className="text-right">
                                <span className="text-xs font-bold text-[var(--admin-text-primary)] block">
                                  ₹{item.price * item.quantity}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* ─── Fixed POS Action Footer ─── */}
                <div className="shrink-0 pt-4 border-t border-[var(--admin-border)] bg-[var(--admin-bg-surface)]">
                  {/* Billing totals */}
                  <div className="flex justify-between items-center pb-4 border-b border-zinc-100">
                    <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--admin-text-primary)]">Total</span>
                    <span className="text-xl font-bold tracking-tight text-[var(--admin-text-primary)]">₹{cachedOrder.total}</span>
                  </div>

                  {/* Action Controls Console */}
                  <div className="pt-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                    
                    {/* Dynamic payment badge */}
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[var(--admin-bg-void)] border border-[var(--admin-border)] flex items-center justify-center text-[var(--admin-text-secondary)]">
                        {cachedOrder.paymentMethod === 'pay-now' ? <Coins size={14} /> : <Receipt size={14} />}
                      </div>
                      <div>
                        <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Billing Status</p>
                        <p className="text-[10px] font-bold uppercase text-[var(--admin-text-primary)] tracking-wider mt-0.5">
                          {cachedOrder.paymentMethod === 'pay-now' ? 'PREPAID ONLINE' : 'PAY TO WAITER'}
                        </p>
                      </div>
                    </div>

                    {/* Prep Status Transition Trigger */}
                    <div className="flex items-center gap-3">
                      {cachedOrder.status !== "completed" && cachedOrder.status !== "cancelled" && (
                        <button
                          onClick={() => updateStatus(cachedOrder._id, "cancelled")}
                          disabled={updatingId === cachedOrder._id}
                          className="py-2.5 px-5 rounded-xl font-bold uppercase tracking-wider text-xs border border-red-500/30 text-red-500 hover:bg-red-50/10 transition-all flex items-center justify-center gap-2"
                        >
                          <span>Cancel Order</span>
                        </button>
                      )}
                      
                      {getNextStatusInfo(cachedOrder.status) && (
                        <button
                          onClick={() => updateStatus(cachedOrder._id, getNextStatusInfo(cachedOrder.status).status)}
                          disabled={updatingId === cachedOrder._id}
                          className={`py-2.5 px-5 rounded-xl font-bold uppercase tracking-wider text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                            getNextStatusInfo(cachedOrder.status).color
                          }`}
                        >
                          {updatingId === cachedOrder._id ? (
                            <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                          ) : (
                            getNextStatusInfo(cachedOrder.status).status === 'preparing' ? <ChefHat size={14} /> : <CheckCircle2 size={14} />
                          )}
                          <span>{getNextStatusInfo(cachedOrder.status).label}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
