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
  Sparkles
} from "lucide-react";
import "./Orders.css";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("active"); // active, completed, all
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  
  // Kitchen checklist local state cache
  const [checkedItems, setCheckedItems] = useState({});
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [updatingId, setUpdatingId] = useState(null);
  const [animatingCompletedId, setAnimatingCompletedId] = useState(null);

  const prevOrdersCountRef = useRef(0);

  // Fetch orders from REST API
  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
        
        // Auto-select the first order if none is selected
        if (data.data.length > 0 && !selectedOrderId) {
          // Default to the first active order
          const activeOrders = data.data.filter(o => o.status !== "completed");
          if (activeOrders.length > 0) {
            setSelectedOrderId(activeOrders[0]._id);
          } else {
            setSelectedOrderId(data.data[0]._id);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Poll database every 4 seconds to silently retrieve new data without forcing reload
  useEffect(() => {
    fetchOrders(); // Initial full load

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
    const content = `
      <html>
        <head>
          <title>KOT - #${order.orderNumber || order._id.slice(-6).toUpperCase()}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 24px; width: 280px; background: #fff; color: #000; }
            .header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 12px; margin-bottom: 12px; }
            .header h3 { margin: 0 0 6px 0; font-size: 18px; letter-spacing: 2px; }
            .header p { margin: 4px 0; font-size: 12px; }
            .items { width: 100%; border-collapse: collapse; margin: 12px 0; }
            .items td { padding: 6px 0; font-size: 14px; font-weight: bold; }
            .notes { border-top: 2px dashed #000; margin-top: 12px; padding-top: 12px; font-size: 12px; }
            @media print { body { padding: 0; margin: 0; } }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="header">
            <h3>KITCHEN TICKET</h3>
            <p>Table: ${order.tableId}</p>
            <p>ID: #${order.orderNumber || order._id.slice(-6).toUpperCase()}</p>
            <p>${new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <table class="items">
            ${order.items.map(item => `
              <tr>
                <td>${item.quantity}x ${item.name}</td>
              </tr>
            `).join('')}
          </table>
          <div class="notes">
            <p>Notes: ${order.notes || 'None'}</p>
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  };

  // Print Customer Invoice
  const printBill = (order) => {
    const printWindow = window.open("", "_blank");
    const grandTotal = order.total;

    const content = `
      <html>
        <head>
          <title>Bill - #${order.orderNumber || order._id.slice(-6).toUpperCase()}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 24px; width: 280px; background: #fff; color: #000; }
            .header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 12px; margin-bottom: 12px; }
            .header h3 { margin: 0 0 6px 0; font-size: 16px; letter-spacing: 1px; }
            .header p { margin: 4px 0; font-size: 12px; }
            .items { width: 100%; border-collapse: collapse; margin-top: 8px; }
            .items td { padding: 6px 0; font-size: 12px; }
            .totals { border-top: 2px dashed #000; margin-top: 12px; padding-top: 12px; }
            .totals-row { display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0; }
            .totals-row.grand { font-size: 15px; font-weight: bold; border-top: 1px solid #000; padding-top: 6px; margin-top: 6px; }
            .footer { text-align: center; margin-top: 24px; border-top: 1px solid #000; padding-top: 12px; font-size: 11px; }
            @media print { body { padding: 0; margin: 0; } }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="header">
            <h3>MAGNET CLUB & RESTRO</h3>
            <p>Table: ${order.tableId}</p>
            <p>Order ID: #${order.orderNumber || order._id.slice(-6).toUpperCase()}</p>
            <p>${new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <table class="items">
            ${order.items.map(item => `
              <tr>
                <td>${item.quantity}x ${item.name}</td>
                <td style="text-align: right;">₹${item.price * item.quantity}</td>
              </tr>
            `).join('')}
          </table>
          <div class="totals">
            <div class="totals-row grand">
              <span>GRAND TOTAL</span>
              <span>₹${grandTotal}</span>
            </div>
          </div>
          <div class="footer">
            <p>Payment: ${order.paymentMethod === 'pay-now' ? 'Prepaid Online' : order.paymentMethod === 'pay-counter' ? 'Pay at Counter' : 'Pay at Table'}</p>
            <p>Thank you for dining with us</p>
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
        return { label: "Start Cooking", status: "preparing", color: "bg-gold text-black hover:bg-gold/90" };
      case "preparing":
        return { label: "Mark Ready to Serve", status: "ready", color: "bg-emerald-600 text-white hover:bg-emerald-500" };
      case "ready":
      case "served":
        return { label: "Complete & Archive", status: "completed", color: "bg-zinc-800 text-white hover:bg-zinc-700" };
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

  // Synchronize selection with current filtered queue tab list
  useEffect(() => {
    if (filteredOrders.length > 0) {
      const exists = filteredOrders.some(o => o._id === selectedOrderId);
      if (!exists) {
        setSelectedOrderId(filteredOrders[0]._id);
      }
    } else {
      setSelectedOrderId(null);
    }
  }, [filteredOrders, selectedOrderId]);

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

  if (loading && orders.length === 0) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center text-zinc-400 font-sans uppercase tracking-[0.2em] text-xs">
        <div className="w-8 h-8 border-t-2 border-gold rounded-full animate-spin mb-4"></div>
        <span>Retrieving live kitchen feeds...</span>
      </div>
    );
  }

  return (
    <div className="orders-mgmt-container px-4 sm:px-6 py-6 font-sans text-white">
      {/* ─── Top Control Dashboard Header ─── */}
      <div className="flex justify-end items-center gap-3 mb-6">
        {/* Global Action Switches */}
        <button 
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-3 rounded-xl border transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider ${
            soundEnabled 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20' 
              : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
          }`}
          title={soundEnabled ? "Mute New Order Alert" : "Unmute New Order Alert"}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{soundEnabled ? "Chime Active" : "Chime Muted"}</span>
        </button>
        
        <button 
          onClick={() => fetchOrders(true)} 
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-all text-zinc-400"
          title="Manual sync database state"
        >
          <RefreshCcw size={16} />
        </button>
      </div>



      {/* ─── KDS Command Center Master-Detail Workspace ─── */}
      <div className="kds-grid">
        
        {/* ─── LEFT COLUMN: Master Live Orders Queue List ─── */}
        <div className="flex flex-col h-full overflow-hidden">
          {/* Filters console */}
          <div className="bg-zinc-950/60 border border-zinc-900 p-4 rounded-t-2xl border-b-0 space-y-4">
            <div className="flex bg-zinc-900/80 p-1 rounded-xl border border-zinc-800">
              {["active", "completed", "all"].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all ${
                    activeTab === tab 
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/15' 
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            
            <div className="relative">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search table, sequence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-gold transition-all text-white placeholder-zinc-500"
              />
            </div>
          </div>

          {/* Queue List */}
          <div className="kds-queue-container bg-zinc-950/20 border border-zinc-900 p-4 rounded-b-2xl flex-1 space-y-3">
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
                  onClick={() => setSelectedOrderId(order._id)}
                  className={`kds-order-card p-4 flex flex-col gap-3 relative transition-all ${
                    selectedOrderId === order._id ? 'active-selected' : ''
                  } ${isDelayed ? 'delay-warning' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white uppercase tracking-widest">
                          #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                        </span>
                        {isDelayed && (
                          <span className="bg-red-500/15 border border-red-500/30 text-red-500 text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                            Delayed
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-500 block mt-1">
                        Table {order.tableId} • {order.items.length} items
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-zinc-400 font-medium block">
                        {minutesElapsed <= 0 ? 'Just now' : `${minutesElapsed}m ago`}
                      </span>
                      <span className={`text-[9px] font-bold uppercase tracking-widest block mt-1.5 ${
                        order.paymentMethod === 'pay-now' ? 'text-emerald-500' : 'text-amber-500'
                      }`}>
                        {order.paymentMethod === 'pay-now' ? 'Prepaid' : 'Pay Later'}
                      </span>
                    </div>
                  </div>

                  {/* Tiny Item Summary Preview */}
                  <p className="text-[10px] text-zinc-500 line-clamp-1 border-t border-zinc-900/50 pt-2 font-medium">
                    {order.items.map(i => `${i.quantity}x ${i.name}`).join(", ")}
                  </p>

                  {/* Prep Status Color Badge */}
                  <div className="flex justify-between items-center mt-1">
                    <span className={`text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                      (order.status === 'pending' || order.status === 'received') ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                      order.status === 'preparing' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                      order.status === 'completed' ? 'bg-zinc-800 text-zinc-500' :
                      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {order.status === 'received' ? 'Received' : order.status}
                    </span>
                    <span className="text-[10px] font-bold text-white">₹{order.total}</span>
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

        {/* ─── RIGHT COLUMN: Detailed Selected Order Inspector ─── */}
        <div className="kds-detail-container bg-zinc-950/60 border border-zinc-900 rounded-2xl p-6 flex flex-col justify-between overflow-y-auto relative">
          {selectedOrder ? (
            <div className="flex flex-col h-full justify-between gap-6">
              
              {/* Completed drawing green tick animation */}
              {animatingCompletedId === selectedOrder._id && (
                <div className="absolute inset-0 bg-zinc-950/95 z-50 flex flex-col items-center justify-center rounded-2xl backdrop-blur-md transition-all duration-300">
                  <div className="success-checkmark-wrapper">
                    <svg className="checkmark-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                      <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                      <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                    </svg>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400 mt-6 tracking-widest">
                    Order Completed!
                  </p>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1.5 font-medium">
                    Loading Next Ticket...
                  </p>
                </div>
              )}
              
              <div>
                {/* ─── Inspector Header ─── */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-zinc-900">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-bold uppercase tracking-wide text-white">
                        Table {selectedOrder.tableId}
                      </h2>
                      <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md">
                        #{selectedOrder.orderNumber || selectedOrder._id.slice(-6).toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest">
                      Received at {new Date(selectedOrder.createdAt).toLocaleTimeString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button 
                      onClick={() => printKOT(selectedOrder)}
                      className="flex-1 sm:flex-none py-2 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition-all text-[10px] font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-center gap-2"
                    >
                      <Printer size={12} />
                      <span>KOT</span>
                    </button>
                    
                    <button 
                      onClick={() => printBill(selectedOrder)}
                      className="flex-1 sm:flex-none py-2 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition-all text-[10px] font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-center gap-2"
                    >
                      <Printer size={12} />
                      <span>Invoice</span>
                    </button>
                  </div>
                </div>

                {/* Order Cancelled Red HUD Banner */}
                {selectedOrder.status === "cancelled" && (
                  <div className="my-6 p-4 rounded-xl bg-red-500/5 border border-red-500/20 text-red-400 flex items-start gap-3">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5">ORDER HAS BEEN CANCELLED</p>
                      <p className="text-[11px] font-medium leading-relaxed">This ticket has been marked cancelled. No further kitchen actions are required. Inform customer to talk to Frontdesk.</p>
                    </div>
                  </div>
                )}

                {/* ─── Prep Timeline Stepper Progress ─── */}
                {selectedOrder.status !== "cancelled" && (
                  <div className="py-4">
                    <div className="stepper-container">
                      <div className="stepper-line-bg"></div>
                      <div 
                        className="stepper-line-fill" 
                        style={{ 
                          width: `calc(${(getTimelineIndex(selectedOrder.status) / 3) * 100}% - ${(getTimelineIndex(selectedOrder.status) / 3) * 32}px)` 
                        }}
                      ></div>
                      
                      {[
                        { label: "Received", desc: "Received" },
                        { label: "Preparing", desc: "Preparing" },
                        { label: "Ready", desc: "Ready" },
                        { label: "Completed", desc: "Archived" }
                      ].map((step, idx) => {
                        const currentIndex = getTimelineIndex(selectedOrder.status);
                        const isCompleted = idx < currentIndex;
                        const isActive = idx === currentIndex;
                        
                        return (
                          <div key={idx} className="flex flex-col items-center relative z-10 w-24">
                            <div className={`step-node ${isCompleted ? 'completed' : isActive ? 'active' : ''}`}>
                              {isCompleted ? <Check size={14} /> : <span className="text-[10px] font-bold">{idx + 1}</span>}
                            </div>
                            <span className={`step-label text-[8px] font-bold uppercase tracking-widest mt-2 block ${
                              isActive ? 'text-white' : isCompleted ? 'text-emerald-400' : 'text-zinc-600'
                            }`}>
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ─── Customer Notes / Requests ─── */}
                {selectedOrder.notes && (
                  <div className="mb-6 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 flex items-start gap-3">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5">Special Preparations Required</p>
                      <p className="text-[11px] font-medium leading-relaxed">"{selectedOrder.notes}"</p>
                    </div>
                  </div>
                )}

                {/* ─── KITCHEN CHECKLIST ITEMS ─── */}
                <div className="space-y-4 my-6">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] tracking-[0.2em] text-zinc-500 uppercase font-bold">Kitchen Checklist</p>
                    <span className="text-[9px] text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      Interactive
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => {
                      const key = `${selectedOrder._id}-${item._id || item.menuItemId}-${idx}`;
                      const isItemChecked = !!checkedItems[key];

                      return (
                        <div 
                          key={idx}
                          onClick={() => toggleItemChecked(selectedOrder._id, item._id || item.menuItemId, idx)}
                          className={`chef-checkbox flex items-center gap-4 ${isItemChecked ? 'checked-item' : ''}`}
                        >
                          {/* Tactile quantity block acting as checklist toggle */}
                          {isItemChecked ? (
                            <div className="w-8 h-8 rounded-lg bg-emerald-500 border border-emerald-500 flex items-center justify-center shrink-0 text-zinc-950 font-bold transition-all">
                              <Check size={14} strokeWidth={3} />
                            </div>
                          ) : (
                            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-zinc-400 font-bold text-[10px] transition-all">
                              {item.quantity}x
                            </div>
                          )}

                          <div className="flex-1 flex justify-between items-center">
                            <div>
                              <p className="text-xs font-bold text-white uppercase tracking-tight">
                                {item.name}
                              </p>
                              <p className="text-[9px] text-zinc-500 font-medium mt-0.5">
                                ₹{item.price} each
                              </p>
                            </div>
                            
                            <div className="text-right">
                              <span className="text-xs font-bold text-white block">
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

              {/* ─── Inspector Bottom POS Footer ─── */}
              <div className="pt-6 border-t border-zinc-900 space-y-6">
                
                {/* Billing totals */}
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center pt-2 border-t border-zinc-900/50">
                    <span className="text-sm font-bold uppercase tracking-[0.2em] text-white">Total</span>
                    <span className="text-xl font-bold tracking-tight text-white">₹{selectedOrder.total}</span>
                  </div>
                </div>

                {/* ─── Action Controls Console ─── */}
                <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                  
                  {/* Dynamic payment badge */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400">
                      {selectedOrder.paymentMethod === 'pay-now' ? <Coins size={14} /> : <Receipt size={14} />}
                    </div>
                    <div>
                      <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Billing Status</p>
                      <p className="text-[10px] font-bold uppercase text-white tracking-wider mt-0.5">
                        {selectedOrder.paymentMethod === 'pay-now' ? 'PREPAID ONLINE' : 'PAY TO WAITER'}
                      </p>
                    </div>
                  </div>

                  {/* Prep Status Transition Trigger */}
                  <div className="flex items-center gap-3">
                    {selectedOrder.status !== "completed" && selectedOrder.status !== "cancelled" && (
                      <button
                        onClick={() => updateStatus(selectedOrder._id, "cancelled")}
                        disabled={updatingId === selectedOrder._id}
                        className="py-3 px-6 rounded-xl font-bold uppercase tracking-wider text-xs border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all flex items-center justify-center gap-2"
                      >
                        <span>Cancel Order</span>
                      </button>
                    )}
                    
                    {getNextStatusInfo(selectedOrder.status) && (
                      <button
                        onClick={() => updateStatus(selectedOrder._id, getNextStatusInfo(selectedOrder.status).status)}
                        disabled={updatingId === selectedOrder._id}
                        className={`py-3 px-6 rounded-xl font-bold uppercase tracking-wider text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                          getNextStatusInfo(selectedOrder.status).color
                        }`}
                      >
                        {updatingId === selectedOrder._id ? (
                          <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                        ) : (
                          getNextStatusInfo(selectedOrder.status).status === 'preparing' ? <ChefHat size={14} /> : <CheckCircle2 size={14} />
                        )}
                        <span>{getNextStatusInfo(selectedOrder.status).label}</span>
                      </button>
                    )}
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="relative flex items-center justify-center">
                <span className="absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
                  Waiting for orders
                </p>
                <p className="text-[9px] text-zinc-600 uppercase tracking-widest mt-1.5 font-medium">
                  Kitchen is synchronized & ready for new tickets
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
