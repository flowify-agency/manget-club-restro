'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  Eye, 
  ShoppingCart, 
  DollarSign, 
  Activity, 
  Sparkles, 
  Package, 
  ChevronRight, 
  Percent, 
  Zap, 
  ArrowUpRight 
} from 'lucide-react';
import '../Admin.css';

export default function AdminAnalyticsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCoItem, setSelectedCoItem] = useState(null);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState('champions'); // 'champions' | 'low-conv' | 'dormant'

  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setItems(data.data || []);
          if (data.data && data.data.length > 0) {
            setSelectedCoItem(data.data[0]);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading analytics:', err);
        setLoading(false);
      });
  }, []);

  // ─── Mathematical Diagnostics Aggregators ───
  const aggregates = useMemo(() => {
    let totalViews = 0;
    let totalAdds = 0;
    let totalOrders = 0;
    let totalRevenue = 0;

    items.forEach(item => {
      const an = item.analytics || {};
      totalViews += an.viewsCount || 0;
      totalAdds += an.cartAddsCount || 0;
      totalOrders += an.ordersCount || 0;
      totalRevenue += an.revenueGenerated || 0;
    });

    // Fallbacks to avoid division by zero
    const viewsToAddsRate = totalViews > 0 ? (totalAdds / totalViews) * 100 : 0;
    const addsToOrdersRate = totalAdds > 0 ? (totalOrders / totalAdds) * 100 : 0;
    const overallConversion = totalViews > 0 ? (totalOrders / totalViews) * 100 : 0;

    return {
      totalViews,
      totalAdds,
      totalOrders,
      totalRevenue,
      viewsToAddsRate,
      addsToOrdersRate,
      overallConversion
    };
  }, [items]);

  // ─── Category Breakdown Aggregators ───
  const categoriesBreakdown = useMemo(() => {
    const map = {};
    items.forEach(item => {
      const cat = item.category || 'Other';
      const rev = item.analytics?.revenueGenerated || 0;
      const ords = item.analytics?.ordersCount || 0;
      const views = item.analytics?.viewsCount || 0;

      if (!map[cat]) {
        map[cat] = { name: cat, revenue: 0, orders: 0, views: 0 };
      }
      map[cat].revenue += rev;
      map[cat].orders += ords;
      map[cat].views += views;
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue);
  }, [items]);

  // ─── Diagnostic Cohort Slicers ───
  const cohorts = useMemo(() => {
    const list = items.map(item => {
      const an = item.analytics || {};
      const views = an.viewsCount || 0;
      const adds = an.cartAddsCount || 0;
      const orders = an.ordersCount || 0;
      const revenue = an.revenueGenerated || 0;
      
      const clickToCartRate = views > 0 ? (adds / views) * 100 : 0;
      const cartToOrderRate = adds > 0 ? (orders / adds) * 100 : 0;
      const overallConversion = views > 0 ? (orders / views) * 100 : 0;

      return {
        ...item,
        metrics: {
          views,
          adds,
          orders,
          revenue,
          clickToCartRate,
          cartToOrderRate,
          overallConversion
        }
      };
    });

    return {
      // Champions: Highest ordering count & revenue
      champions: [...list]
        .filter(i => i.metrics.orders > 0)
        .sort((a, b) => b.metrics.orders - a.metrics.orders)
        .slice(0, 5),
      
      // High Interest / Low Conversion: High views, but click-to-order is low
      lowConversion: [...list]
        .filter(i => i.metrics.views >= 5) // At least inspected
        .sort((a, b) => a.metrics.overallConversion - b.metrics.overallConversion)
        .slice(0, 5),
      
      // Dormant: Tapped rarely, ordered rarely
      dormant: [...list]
        .sort((a, b) => a.metrics.views - b.metrics.views)
        .slice(0, 5)
    };
  }, [items]);

  // ─── Co-Occurrence Correlation Mapping (Frequently Bought Together) ───
  const coOccurrences = useMemo(() => {
    if (!selectedCoItem || !selectedCoItem.analytics || !selectedCoItem.analytics.coOccurrences) {
      return [];
    }

    return selectedCoItem.analytics.coOccurrences
      .map(co => {
        const fullItem = items.find(i => String(i._id) === String(co.menuItemId));
        const totalOrdsOfSubject = selectedCoItem.analytics.ordersCount || 1;
        const correlationPercentage = (co.count / totalOrdsOfSubject) * 100;

        return {
          itemId: co.menuItemId,
          name: fullItem ? fullItem.name : 'Unknown Item',
          category: fullItem ? fullItem.category : 'Unknown',
          isVeg: fullItem ? fullItem.isVeg : true,
          count: co.count,
          percentage: correlationPercentage
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [selectedCoItem, items]);

  if (loading) {
    return (
      <div className="h-dvh bg-[#F9FAFB] text-zinc-800 font-sans max-w-md mx-auto flex flex-col items-center justify-center overflow-hidden">
        <div className="menu-loader"></div>
        <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-400 mt-4 animate-pulse">
          Parsing Neural Product Analytics...
        </p>
      </div>
    );
  }

  return (
    <div className="admin-menu-page p-6 max-w-7xl mx-auto space-y-8 font-sans text-zinc-900 bg-[#F9FAFB]">
      
      {/* Header */}
      <div className="flex flex-col gap-1.5 border-b border-zinc-200/80 pb-5">
        <h1 className="text-3xl font-black uppercase tracking-tight text-zinc-900 select-none">
          Product Insights & Funnels
        </h1>
      </div>

      {/* Grid Row 2: Funnel Diagnostics & Category Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Category Contribution Card */}
        <div className="lg:col-span-3 bg-white border border-zinc-200/85 rounded-3xl p-6 flex flex-col justify-between shadow-[0_4px_12px_rgba(9,9,11,0.015)]">
          <div className="border-b border-zinc-150 pb-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900">Revenue By Category</h2>
            <p className="text-[9px] font-semibold text-zinc-450 uppercase tracking-widest mt-0.5">Contribution to income streams</p>
          </div>

          <div className="mt-4 flex-1 space-y-4">
            {categoriesBreakdown.slice(0, 4).map(cat => {
              const totalRevenue = aggregates.totalRevenue || 1;
              const ratio = (cat.revenue / totalRevenue) * 100;
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-[9.5px] uppercase font-bold tracking-wider">
                    <span className="text-zinc-600">{cat.name}</span>
                    <span className="text-zinc-900 font-black">₹{cat.revenue.toLocaleString()} <span className="text-zinc-450 ml-1">({ratio.toFixed(0)}%)</span></span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200/50">
                    <div className="h-full bg-red-600 rounded-full" style={{ width: `${Math.max(2, ratio)}%` }} />
                  </div>
                </div>
              );
            })}
            {categoriesBreakdown.length === 0 && (
              <p className="text-[10px] text-zinc-400 italic text-center py-8">No category data recorded yet</p>
            )}
          </div>
        </div>

      </div>

      {/* Grid Row 3: Product Cohorts Deep-Dive */}
      <div className="bg-white border border-zinc-200/85 rounded-3xl p-6 space-y-6 shadow-[0_4px_12px_rgba(9,9,11,0.015)]">
        
        {/* Tabs Selectors */}
        <div className="flex justify-between items-center border-b border-zinc-150 pb-4 overflow-x-auto gap-4 hide-scrollbar">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setActiveAnalysisTab('champions')}
              className={`px-4 py-2 rounded-xl text-[10px] uppercase font-extrabold tracking-widest border transition-all ${
                activeAnalysisTab === 'champions'
                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                  : 'bg-zinc-50 text-zinc-500 border-zinc-200/85 hover:text-zinc-800'
              }`}
            >
              Champions
            </button>
            <button
              onClick={() => setActiveAnalysisTab('low-conv')}
              className={`px-4 py-2 rounded-xl text-[10px] uppercase font-extrabold tracking-widest border transition-all ${
                activeAnalysisTab === 'low-conv'
                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                  : 'bg-zinc-50 text-zinc-500 border-zinc-200/85 hover:text-zinc-800'
              }`}
            >
              High Interest / Low Conversion
            </button>
            <button
              onClick={() => setActiveAnalysisTab('dormant')}
              className={`px-4 py-2 rounded-xl text-[10px] uppercase font-extrabold tracking-widest border transition-all ${
                activeAnalysisTab === 'dormant'
                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                  : 'bg-zinc-50 text-zinc-500 border-zinc-200/85 hover:text-zinc-800'
              }`}
            >
              Dormant
            </button>
          </div>
          
          <div className="text-zinc-450 text-[8.5px] uppercase tracking-wider font-extrabold text-right shrink-0">
            {activeAnalysisTab === 'champions' && '🏆 Top selling items in the store'}
            {activeAnalysisTab === 'low-conv' && '⚠️ Inspected frequently, but rarely ordered (check pricing!)'}
            {activeAnalysisTab === 'dormant' && '❄️ Rarely clicked, rarely ordered (needs promotions)'}
          </div>
        </div>

        {/* Cohort items list */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[10.5px]">
            <thead>
              <tr className="border-b border-zinc-150 text-zinc-400 uppercase tracking-wider font-bold">
                <th className="py-3 px-4 pl-0">Product Info</th>
                <th className="py-3 px-4">Views</th>
                <th className="py-3 px-4">Cart Adds</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Click-to-Cart</th>
                <th className="py-3 px-4 text-right">Revenue Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {cohorts[activeAnalysisTab === 'champions' ? 'champions' : activeAnalysisTab === 'low-conv' ? 'lowConversion' : 'dormant'].map(item => (
                <tr key={item._id} className="hover:bg-zinc-50/50 group transition-colors">
                  <td className="py-3.5 px-4 pl-0 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-zinc-50 border border-zinc-200/60 flex items-center justify-center text-[7px] text-zinc-400 uppercase shrink-0 relative overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <span>No image</span>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`w-3.5 h-3.5 border flex items-center justify-center shrink-0 rounded-[3px] ${
                          item.isVeg ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-rose-500/40 bg-rose-500/5'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        </span>
                        <p className="font-extrabold uppercase text-zinc-900 group-hover:text-red-650 transition-colors">{item.name}</p>
                      </div>
                      <p className="text-[9px] font-bold text-zinc-400 uppercase mt-0.5">{item.category}</p>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-black text-zinc-800">{item.metrics.views}</td>
                  <td className="py-3.5 px-4 font-black text-amber-600">{item.metrics.adds}</td>
                  <td className="py-3.5 px-4 font-black text-emerald-600">{item.metrics.orders}</td>
                  <td className="py-3.5 px-4 font-black">
                    <span className={item.metrics.clickToCartRate >= 50 ? 'text-emerald-600' : item.metrics.clickToCartRate >= 20 ? 'text-amber-600' : 'text-rose-600'}>
                      {item.metrics.clickToCartRate.toFixed(0)}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-black text-zinc-900">₹{item.metrics.revenue.toLocaleString()}</td>
                </tr>
              ))}
              {cohorts[activeAnalysisTab === 'champions' ? 'champions' : activeAnalysisTab === 'low-conv' ? 'lowConversion' : 'dormant'].length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[10px] text-zinc-400 italic">No diagnostic items matched in this cohort</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Grid Row 4: Frequently Bought Together Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Subject selector sidebar panel */}
        <div className="bg-white border border-zinc-200/85 rounded-3xl p-6 space-y-4 shadow-[0_4px_12px_rgba(9,9,11,0.015)]">
          <div className="border-b border-zinc-150 pb-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900">Subject Selector</h2>
            <p className="text-[9px] font-semibold text-zinc-450 uppercase tracking-widest mt-0.5">Select item for correlation mapping</p>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 hide-scrollbar divide-y divide-zinc-100">
            {items.map(item => {
              const isSelected = selectedCoItem && String(selectedCoItem._id) === String(item._id);
              return (
                <button
                  key={item._id}
                  onClick={() => setSelectedCoItem(item)}
                  className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between text-left transition-all ${
                    isSelected
                      ? 'bg-zinc-900 text-white font-bold'
                      : 'hover:bg-zinc-50 text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold tracking-wide truncate pr-4">{item.name}</span>
                  <span className={`text-[8.5px] uppercase font-black px-1.5 py-0.5 rounded ${
                    isSelected 
                      ? 'bg-white/20 text-white' 
                      : 'bg-zinc-100 border border-zinc-200/50 text-zinc-450'
                  }`}>
                    {(item.analytics?.ordersCount || 0)} ords
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Correlation analysis display board */}
        <div className="lg:col-span-2 bg-white border border-zinc-200/85 rounded-3xl p-6 space-y-6 shadow-[0_4px_12px_rgba(9,9,11,0.015)]">
          <div className="flex justify-between items-start border-b border-zinc-150 pb-4">
            <div>
              <span className="text-[8.5px] font-black uppercase text-red-605 tracking-widest">Co-Occurrence Matrix</span>
              <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900 mt-1">
                Frequently Bought with: <span className="text-red-600">"{selectedCoItem?.name || 'NoneSelected'}"</span>
              </h2>
            </div>
            {selectedCoItem && (
              <div className="text-right shrink-0">
                <span className="text-[8.5px] font-bold text-zinc-400 uppercase block tracking-wider">Baseline Orders</span>
                <span className="text-xs font-black text-zinc-800">{selectedCoItem.analytics?.ordersCount || 0} checkouts</span>
              </div>
            )}
          </div>

          {/* Co-occurrence matches list */}
          <div className="space-y-4">
            {coOccurrences.map(co => (
              <div key={co.itemId} className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${co.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <div>
                    <h4 className="text-[11px] font-extrabold uppercase text-zinc-900 tracking-wide">{co.name}</h4>
                    <span className="text-[8.5px] font-bold text-zinc-400 uppercase tracking-widest">{co.category}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-[8.5px] text-zinc-400 font-bold uppercase tracking-wider block">Combo Frequency</span>
                    <span className="text-[10px] font-black text-zinc-850">{co.count} orders together</span>
                  </div>
                  <div className="w-14 text-right">
                    <span className="text-emerald-600 font-black text-xs block">{co.percentage.toFixed(0)}%</span>
                    <span className="text-[8px] text-zinc-400 uppercase font-black block tracking-widest">Overlap</span>
                  </div>
                </div>
              </div>
            ))}
            
            {coOccurrences.length === 0 && (
              <div className="py-12 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-zinc-50 border border-zinc-200/60 flex items-center justify-center text-zinc-400 mx-auto">
                  <Zap size={16} />
                </div>
                <h4 className="text-[11px] font-extrabold uppercase text-zinc-550 tracking-wider">No Correlation Registered</h4>
                <p className="text-[9px] text-zinc-450 leading-relaxed max-w-xs mx-auto">
                  This item has not been checked out together with any other catalog items in a single ticket yet.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
