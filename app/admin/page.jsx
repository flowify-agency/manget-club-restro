"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Utensils, Users, TrendingUp, ChevronRight } from "lucide-react";
import "./Admin.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    activeOrders: 0,
    menuItems: 0,
    todaySales: 0,
    recentOrders: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [ordersRes, menuRes] = await Promise.all([
          fetch("/api/orders"),
          fetch("/api/menu")
        ]);
        
        const ordersData = await ordersRes.json();
        const menuData = await menuRes.json();

        if (ordersData.success && menuData.success) {
          const today = new Date().toDateString();
          const todayOrders = ordersData.data.filter(o => new Date(o.createdAt).toDateString() === today);
          
          setStats({
            activeOrders: ordersData.data.filter(o => o.status !== 'completed').length,
            menuItems: menuData.data.length,
            todaySales: todayOrders.reduce((acc, o) => acc + o.total, 0),
            recentOrders: ordersData.data.slice(0, 5)
          });
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching stats:", error);
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return (
    <div className="loader-container">
      <div className="loader"></div>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <h1 className="admin-page-title">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard 
          icon={<ShoppingBag className="text-blue-500" />} 
          label="Active Orders" 
          value={stats.activeOrders} 
          trend="+2 since last hour"
        />
        <StatCard 
          icon={<TrendingUp className="text-emerald-500" />} 
          label="Today's Revenue" 
          value={`₹${stats.todaySales}`} 
          trend="Live Updates"
        />
        <StatCard 
          icon={<Utensils className="text-amber-500" />} 
          label="Menu Items" 
          value={stats.menuItems} 
          trend="Across 5 categories"
        />
        <StatCard 
          icon={<Users className="text-purple-500" />} 
          label="Staff Online" 
          value="4" 
          trend="Active Now"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="admin-panel max-w-none">
          <div className="flex justify-between items-center mb-6">
            <h2 className="mb-0!">Recent Orders</h2>
            <Link href="/admin/orders" className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white flex items-center gap-1">
              View All <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-4">
            {stats.recentOrders.map((order) => (
              <div key={order._id} className="flex items-center justify-between p-4 bg-zinc-950 rounded-xl border border-zinc-800">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-[10px] font-bold">
                    #{order.orderNumber || order._id.slice(-4)}
                  </div>
                  <div>
                    <p className="text-sm font-bold">Table {order.tableId}</p>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{new Date(order.createdAt).toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className={`text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded-full border ${order.status === 'pending' ? 'border-amber-500/30 text-amber-500' : 'border-zinc-700 text-zinc-500'}`}>
                  {order.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="admin-panel max-w-none">
          <h2>Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <QuickLinkCard 
              href="/admin/orders" 
              label="Live Orders" 
              desc="Manage active tables" 
            />
            <QuickLinkCard 
              href="/admin/menu" 
              label="Update Menu" 
              desc="Prices & availability" 
            />
            <QuickLinkCard 
              href="/admin/events/ticketverifier" 
              label="Verify Tickets" 
              desc="Scan entry codes" 
            />
            <QuickLinkCard 
              href="/admin/staff" 
              label="Staff Panel" 
              desc="Access controls" 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, trend }) {
  return (
    <div className="admin-panel p-6! mb-0! max-w-none! hover:border-zinc-500 transition-colors group">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-zinc-950 rounded-xl group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">{label}</p>
      </div>
      <p className="text-3xl font-bold mb-2">{value}</p>
      <p className="text-[10px] text-zinc-500 font-medium">{trend}</p>
    </div>
  );
}

function QuickLinkCard({ href, label, desc }) {
  return (
    <Link href={href} className="p-6 bg-zinc-950 border border-zinc-800 rounded-xl hover:border-white transition-all group">
      <p className="text-sm font-bold mb-1 group-hover:text-gold-gradient transition-all">{label}</p>
      <p className="text-[10px] text-zinc-500">{desc}</p>
    </Link>
  );
}
