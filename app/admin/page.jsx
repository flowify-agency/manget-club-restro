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
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [ordersRes, menuRes, reviewsRes] = await Promise.all([
          fetch("/api/orders"),
          fetch("/api/menu?all=true"),
          fetch("/api/reviews")
        ]);
        
        const ordersData = await ordersRes.json();
        const menuData = await menuRes.json();
        const reviewsData = await reviewsRes.json();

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
        if (reviewsData.success) {
          setReviews(reviewsData.data);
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
      {/* Redesigned Premium Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <p style={{ fontSize: '10px', color: '#71717a', letterSpacing: '0.25em', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' }}>
          HQ CONTROL CONSOLE
        </p>
        <h1 className="text-white londrina-shadow-regular uppercase tracking-wider text-4xl block">
          Dashboard Overview
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard 
          icon={<ShoppingBag className="text-zinc-400" size={18} />} 
          label="Active Orders" 
          value={stats.activeOrders} 
          trend="+2 since last hour"
        />
        <StatCard 
          icon={<TrendingUp className="text-zinc-400" size={18} />} 
          label="Today's Revenue" 
          value={`₹${stats.todaySales}`} 
          trend="Live Updates"
        />
        <StatCard 
          icon={<Utensils className="text-zinc-400" size={18} />} 
          label="Menu Items" 
          value={stats.menuItems} 
          trend="Across 5 categories"
        />
        <StatCard 
          icon={<Users className="text-zinc-400" size={18} />} 
          label="Staff Online" 
          value="4" 
          trend="Active Now"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="admin-panel max-w-none" style={{ background: 'rgba(10, 10, 10, 0.4)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex justify-between items-center mb-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '1rem' }}>
            <h2 className="mb-0!" style={{ border: 'none', padding: 0, margin: 0, fontSize: '1.1rem', fontFamily: 'inherit', fontWeight: '600' }}>Recent Orders</h2>
            <Link href="/admin/orders" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white flex items-center gap-1 transition-colors">
              View All <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-4">
            {stats.recentOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#71717a', fontSize: '0.85rem' }}>
                No recent orders found.
              </div>
            ) : (
              stats.recentOrders.map((order) => (
                <div key={order._id} className="flex items-center justify-between p-4 bg-zinc-950/60 rounded-xl border border-zinc-900 hover:border-zinc-700/30 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] font-bold text-white">
                      #{order.orderNumber || order._id.slice(-4)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Table {order.tableId}</p>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider">{new Date(order.createdAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div className={`text-[8px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${order.status === 'pending' ? 'border-amber-500/30 text-amber-500 bg-amber-500/5' : 'border-zinc-800 text-zinc-500'}`}>
                    {order.status}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="admin-panel max-w-none" style={{ background: 'rgba(10, 10, 10, 0.4)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <h2 style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '1rem', marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: '600' }}>Quick Actions</h2>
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
              href="/admin/events?verify=true" 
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

      {/* Customer Reviews Section */}
      <div className="admin-panel max-w-none mt-8" style={{ background: 'rgba(10, 10, 10, 0.4)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex justify-between items-center mb-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '1rem' }}>
          <h2 className="mb-0!" style={{ border: 'none', padding: 0, margin: 0, fontSize: '1.1rem', fontFamily: 'inherit', fontWeight: '600' }}>Customer Reviews</h2>
          <span style={{ fontSize: '10px', color: '#71717a', letterSpacing: '0.15em', fontWeight: 'bold' }}>
            {reviews.length} TOTAL REVIEWS
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" style={{ minWidth: '500px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <th style={{ padding: '0.75rem 1rem', fontSize: '9px', fontWeight: 'bold', color: '#71717a', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Table</th>
                <th style={{ padding: '0.75rem 1rem', fontSize: '9px', fontWeight: 'bold', color: '#71717a', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Sentiment</th>
                <th style={{ padding: '0.75rem 1rem', fontSize: '9px', fontWeight: 'bold', color: '#71717a', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Feedback Details</th>
                <th style={{ padding: '0.75rem 1rem', fontSize: '9px', fontWeight: 'bold', color: '#71717a', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Submitted At</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: '#71717a', fontSize: '0.85rem' }}>
                    No customer reviews found.
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr key={review._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }} className="hover:bg-white/2 transition-colors">
                    <td style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 'bold', color: '#fff' }}>
                      Table {review.tableId || review.tableNumber}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[8px] font-bold uppercase tracking-wider border ${
                        review.enjoyed 
                          ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' 
                          : 'border-red-500/30 text-red-400 bg-red-500/5'
                      }`}>
                        {review.enjoyed ? '😊 Satisfied' : '😞 Issues Reported'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem', color: '#a1a1aa' }}>
                      {review.feedback || 'No written feedback provided.'}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '10px', color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {new Date(review.createdAt).toLocaleDateString()} at {new Date(review.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, trend }) {
  return (
    <div className="admin-panel p-6! mb-0! max-w-none! hover:border-zinc-700/50 hover:shadow-[0_0_20px_rgba(255,255,255,0.02)] transition-all duration-300 group" style={{ background: 'rgba(10, 10, 10, 0.4)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-900 group-hover:scale-105 group-hover:border-zinc-700/30 transition-all duration-300">
          {icon}
        </div>
        <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">{label}</p>
      </div>
      <p className="text-3xl font-bold mb-2 text-white group-hover:text-white transition-colors duration-300">{value}</p>
      <p className="text-[10px] text-zinc-500 font-medium">{trend}</p>
    </div>
  );
}

function QuickLinkCard({ href, label, desc }) {
  return (
    <Link href={href} className="p-6 bg-zinc-950/40 border border-zinc-800/80 rounded-xl hover:border-zinc-700/50 hover:shadow-[0_0_20px_rgba(255,255,255,0.02)] transition-all duration-300 group block">
      <p className="text-sm font-bold mb-1 group-hover:text-white transition-all duration-300 tracking-wide text-white">{label}</p>
      <p className="text-[10px] text-zinc-500 group-hover:text-zinc-400 transition-colors duration-300">{desc}</p>
    </Link>
  );
}
