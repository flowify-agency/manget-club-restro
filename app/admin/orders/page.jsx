"use client";

import { useState, useEffect } from "react";
import { Printer, Check, Clock, ChevronRight, Search, RefreshCcw } from "lucide-react";
import "./Orders.css";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("active"); // active, completed, all

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders(orders.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const printKOT = (order) => {
    const printWindow = window.open("", "_blank");
    const content = `
      <html>
        <head>
          <title>KOT - #${order.orderNumber || order._id.slice(-4)}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 20px; width: 300px; }
            .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
            .items { width: 100%; border-collapse: collapse; }
            .items td { padding: 5px 0; }
            .footer { border-top: 1px dashed #000; margin-top: 10px; padding-top: 10px; font-weight: bold; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="header">
            <h3>KITCHEN ORDER TICKET</h3>
            <p>Table: ${order.tableId}</p>
            <p>Date: ${new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <table class="items">
            ${order.items.map(item => `
              <tr>
                <td>${item.quantity}x ${item.name}</td>
              </tr>
            `).join('')}
          </table>
          <div class="footer">
            <p>Notes: ${order.notes || 'None'}</p>
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  };

  const printBill = (order) => {
    const printWindow = window.open("", "_blank");
    const content = `
      <html>
        <head>
          <title>Bill - #${order.orderNumber || order._id.slice(-4)}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 20px; width: 300px; }
            .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
            .items { width: 100%; border-collapse: collapse; }
            .items td { padding: 5px 0; }
            .total { border-top: 1px dashed #000; margin-top: 10px; padding-top: 10px; font-weight: bold; text-align: right; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="header">
            <h2>MANGET CLUB & RESTRO</h2>
            <p>Table: ${order.tableId}</p>
            <p>Order: #${order.orderNumber || order._id.slice(-4)}</p>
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
          <div class="total">
            <p>Subtotal: ₹${order.total}</p>
            <p>Taxes (5%): ₹${(order.total * 0.05).toFixed(0)}</p>
            <p style="font-size: 1.2rem;">TOTAL: ₹${(order.total * 1.05).toFixed(0)}</p>
          </div>
          <div style="text-align: center; margin-top: 20px;">
            <p>Thank You!</p>
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customerPhone?.includes(searchTerm) || 
      order.tableId?.toString().includes(searchTerm) ||
      order._id.includes(searchTerm);
    
    if (activeTab === "active") return matchesSearch && order.status !== "completed";
    if (activeTab === "completed") return matchesSearch && order.status === "completed";
    return matchesSearch;
  });

  if (loading) return (
    <div className="loader-container">
      <div className="loader"></div>
    </div>
  );

  return (
    <div className="orders-mgmt-container">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="admin-page-title mb-1 flex items-center gap-3">
            <span className="live-indicator"></span>
            Live Orders
          </h1>
          <p className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Real-time status control</p>
        </div>
        <button onClick={fetchOrders} className="p-3 bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-all border border-zinc-800">
          <RefreshCcw size={18} className="text-zinc-400" />
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-2">Received</p>
          <p className="text-3xl font-bold">{orders.filter(o => o.status === 'pending' || o.status === 'received').length}</p>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-2">Preparing</p>
          <p className="text-3xl font-bold">{orders.filter(o => o.status === 'preparing').length}</p>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-2">Total Sales (Today)</p>
          <p className="text-3xl font-bold">₹{orders.filter(o => new Date(o.createdAt).toDateString() === new Date().toDateString()).reduce((acc, o) => acc + o.total, 0)}</p>
        </div>
      </div>

      <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl overflow-hidden backdrop-blur-sm">
        {/* Controls */}
        <div className="p-6 border-b border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            {["active", "completed", "all"].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </div>
          
          <div className="relative w-full md:w-64">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search phone or table..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-white transition-all text-white"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-zinc-950/50">
                <th className="px-6 py-4 text-left text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Order</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Details</th>
                <th className="px-6 py-4 text-left text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Status</th>
                <th className="px-6 py-4 text-right text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredOrders.map((order) => (
                <tr key={order._id} className="group hover:bg-zinc-800/20 transition-all">
                  <td className="px-6 py-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white uppercase tracking-widest">#{order.orderNumber || order._id.slice(-4)}</span>
                      <span className="text-[10px] text-zinc-500 mt-1">{new Date(order.createdAt).toLocaleTimeString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-white">Table {order.tableId}</span>
                      <span className="text-[10px] text-zinc-400 mt-1 line-clamp-1">
                        {order.items.length} items • {order.items.map(i => i.name).join(', ')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <select 
                      value={order.status}
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                      className={`
                        text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border bg-zinc-950 focus:outline-none transition-all
                        ${(order.status === 'pending' || order.status === 'received') ? 'border-amber-500/50 text-amber-500' : 
                          order.status === 'preparing' ? 'border-blue-500/50 text-blue-500' : 
                          (order.status === 'served' || order.status === 'ready') ? 'border-emerald-500/50 text-emerald-500' : 
                          'border-zinc-700 text-zinc-500'}
                      `}
                    >
                      <option value="received">Received</option>
                      <option value="preparing">Preparing</option>
                      <option value="ready">Ready</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => printKOT(order)}
                        className="p-2 hover:bg-white hover:text-black rounded-lg transition-all text-zinc-400 flex items-center gap-2 text-[10px] font-bold uppercase"
                      >
                        <Printer size={14} /> KOT
                      </button>
                      <button 
                        onClick={() => printBill(order)}
                        className="p-2 hover:bg-white hover:text-black rounded-lg transition-all text-zinc-400 flex items-center gap-2 text-[10px] font-bold uppercase"
                      >
                        <Printer size={14} /> BILL
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-20 text-center text-zinc-500 text-xs font-medium italic">
                    No orders found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
