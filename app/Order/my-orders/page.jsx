"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  CheckCircle, ChefHat, Clock, Package, 
  ChevronRight, ArrowLeft, ArrowRight, User,
  Menu, ShoppingBag, History, BookOpen, X, Home,
  Salad, Activity, Birdhouse
} from "lucide-react";
import MenuItemImage from "@/app/components/MenuItemImage";
import { motion, AnimatePresence } from "motion/react";
import Magnet from "@/app/components/Magnet";
import { useCart } from "@/lib/cart";
import "../in/dine-in.css";

const statusConfig = {
  pending: { label: "Received", icon: Clock },
  preparing: { label: "Preparing", icon: ChefHat },
  ready: { label: "Ready", icon: Package },
  completed: { label: "Done", icon: CheckCircle },
};

export default function MyOrdersPage() {
  const router = useRouter();
  const cartContext = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [searchPhone, setSearchPhone] = useState("");
  const [orders, setOrders] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [phoneError, setPhoneError] = useState("");
  const [reserveParam, setReserveParam] = useState(null);
  const [tableId, setTableId] = useState("1");

  // Extract table ID and details
  const cartCount = useMemo(() => {
    if (!tableId) return 0;
    return cartContext.getCartCount(tableId) || 0;
  }, [tableId, cartContext]);

  const formattedTableDisplay = useMemo(() => {
    if (!tableId) return "";
    try {
      const decoded = decodeURIComponent(tableId);
      return decoded.replace(/^table[\s-_]*/i, "").trim();
    } catch (e) {
      return tableId.replace(/^table[\s-_]*/i, "").trim();
    }
  }, [tableId]);
  
  // Check localStorage for stored phone, reserve param, and table on mount
  useEffect(() => {
    const storedPhone = localStorage.getItem('customerPhone');
    if (storedPhone) {
      setSearchPhone(storedPhone);
    } else {
      setIsLoading(false);
    }

    const storedTable = localStorage.getItem('customerTable');
    if (storedTable) {
      setTableId(storedTable);
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const resVal = params.get('reserve') || params.get('r');
      if (resVal) {
        setReserveParam(resVal);
      }
    }
  }, []);

  // Fetch orders from MongoDB
  useEffect(() => {
    if (!searchPhone) {
      setOrders(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    fetch(`/api/orders?phone=${encodeURIComponent(searchPhone)}`)
      .then(r => r.json())
      .then(res => {
        if (res.success) {
          setOrders(res.data);
          if (res.data?.[0]?.tableId) {
            setTableId(res.data[0].tableId);
            localStorage.setItem('customerTable', res.data[0].tableId);
          }
        }
        else setOrders([]);
        setIsLoading(false);
      })
      .catch(() => {
        setOrders([]);
        setIsLoading(false);
      });
  }, [searchPhone]);

  const handleLookup = () => {
    if (phoneNumber.length !== 10) {
      setPhoneError("Enter 10 digit number");
      return;
    }
    const fullPhone = `+91${phoneNumber}`;
    localStorage.setItem('customerPhone', fullPhone);
    setSearchPhone(fullPhone);
  };

  const handleLogout = () => {
    localStorage.removeItem('customerPhone');
    setSearchPhone("");
    setOrders(null);
  };

  if (isLoading) {
    return (
      <div className="h-dvh bg-[#FCFCFD] text-[#09090b] font-sans max-w-md mx-auto selection:bg-red-500/10 flex flex-col overflow-hidden relative">
        <div className="dine-menu-grid" />
        <div className="scanner-glow-bg" />

        {/* Skeleton Navbar */}
        <header className="shrink-0 z-40 bg-white/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between border-b border-zinc-100">
          <div className="flex flex-col">
            <div className="inline-block">
              <span className="block text-2xl tracking-[0.16em] text-zinc-900 uppercase leading-none font-black font-sans select-none animate-pulse">
                MANGET
              </span>
              <span className="block text-[8px] font-bold tracking-[0.25em] text-red-650/40 uppercase mt-1 font-sans select-none">
                CLUB & RESTRO
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-200/60 flex items-center justify-center shrink-0 animate-pulse" />
        </header>

        {/* Skeleton Content */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
          {/* Skeleton Title/Header */}
          <div className="space-y-2 animate-pulse">
            <div className="h-4 w-28 bg-zinc-100 rounded" />
            <div className="h-2 w-48 bg-zinc-50/80 rounded" />
          </div>

          {/* Skeleton Order Cards */}
          {[1, 2].map((n) => (
            <div
              key={n}
              className="p-6 rounded-2xl bg-white border border-zinc-100 shadow-xs space-y-4 animate-pulse"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="h-3.5 w-24 bg-zinc-150 rounded" />
                  <div className="h-2 w-32 bg-zinc-100 rounded" />
                </div>
                <div className="h-5 w-14 bg-zinc-150 rounded-full" />
              </div>
              <div className="h-2 w-5/6 bg-zinc-100 rounded" />
              <div className="flex justify-between items-center pt-2">
                <div className="h-4 w-12 bg-zinc-150 rounded" />
                <div className="h-3 w-16 bg-zinc-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const activeOrders = orders?.filter(o => o.status !== "completed") || [];
  const pastOrders = orders?.filter(o => o.status === "completed") || [];

  return (
    <div className="min-h-dvh bg-[#FCFCFD] text-[#09090b] font-sans flex flex-col overflow-x-hidden relative">
      <div className="dine-menu-grid" />
      <div className="scanner-glow-bg" />
      {/* Header */}
      <header className="shrink-0 z-40 bg-white/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between border-b border-zinc-100 sticky top-0">
        <div className="flex flex-col">
          <Magnet padding={50} magnetStrength={2}>
            <Link href="/">
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block cursor-pointer"
              >
                <span className="block text-2xl tracking-[0.16em] text-zinc-900 uppercase leading-none font-black font-sans select-none">
                  MANGET
                </span>
                <span className="block text-[8px] font-bold tracking-[0.25em] text-red-600 uppercase mt-1 font-sans select-none">
                  CLUB & RESTRO
                </span>
              </motion.div>
            </Link>
          </Magnet>
        </div>
        <Magnet padding={50} magnetStrength={2}>
          <button
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(25);
              setMenuOpen(true);
            }}
            className="w-10 h-10 rounded-xl text-zinc-700 flex items-center justify-center active:scale-90 hover:bg-zinc-100/50 hover:border-zinc-300 transition-all cursor-pointer shrink-0"
            aria-label="Open Menu"
          >
            <Menu size={20} className="text-zinc-700" />
          </button>
        </Magnet>
      </header>

      <main className="flex-1 max-w-md w-full mx-auto px-6 py-8 flex flex-col justify-center relative z-10">
        {!searchPhone ? (
          <div className="w-full py-10 px-6 bg-white shadow-[0_12px_40px_rgba(9,9,11,0.06)] rounded-3xl animate-in fade-in slide-in-from-bottom-6 duration-500 text-center">
            
            <h1 className="text-2xl font-black uppercase tracking-tight mb-2 text-zinc-900">Track Your Orders</h1>
            <p className="text-[10px] text-zinc-400 mb-10 leading-relaxed font-bold uppercase tracking-[0.18em] text-center">
              Enter your phone number that you entered while ordering.
            </p>
            
            <div className="space-y-4">
              <div className={`flex items-center bg-zinc-50/50 border transition-all duration-300 rounded-2xl overflow-hidden focus-within:bg-white focus-within:border-red-500/30 focus-within:shadow-[0_8px_30px_rgba(239,68,68,0.03)] ${phoneError ? 'border-red-500' : 'border-zinc-200/80'}`}>
                <span className="pl-5 pr-3 text-sm text-zinc-400 font-extrabold tracking-wider border-r border-zinc-150">+91</span>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => { setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10)); setPhoneError(''); }}
                  placeholder="00000 00000"
                  className="flex-1 bg-transparent px-4 py-5 text-sm font-extrabold tracking-widest outline-none placeholder:text-zinc-300 text-zinc-850"
                />
              </div>
              {phoneError && <p className="text-[10px] text-red-500 font-extrabold uppercase tracking-wider ml-1">{phoneError}</p>}
              
              <button 
                onClick={handleLookup}
                className="w-full py-5 bg-zinc-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-md shadow-zinc-950/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 hover:bg-black hover:scale-[0.99] cursor-pointer"
              >
                Continue <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-12 animate-in fade-in duration-500">
            {/* Active Orders */}
            <section>
              <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-6 uppercase font-bold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse"></span>
                Active Orders
              </p>
              
              {activeOrders.length === 0 ? (
                <div className="p-10 text-center rounded-3xl border border-dashed border-zinc-200 bg-white/60">
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest italic">No active orders right now.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeOrders.map((order) => (
                    <Link key={order._id} href={`/Order/in/order-status/${order._id}`} className="block p-6 rounded-2xl border border-zinc-150 bg-white hover:border-black hover:shadow-xl transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-black">Order #{order.orderNumber || order._id.slice(-4)}</p>
                          <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mt-1">Table {order.tableId} • {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <div className="px-3 py-1 bg-black text-white rounded-full text-[8px] font-bold uppercase tracking-widest">
                          {order.status}
                        </div>
                      </div>
                      <div className="mb-4">
                        <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                          {order.items.length} {order.items.length === 1 ? 'item' : 'items'} • {order.items.map(i => i.name).join(', ')}
                        </p>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-black tracking-tight">₹{order.total}</p>
                        <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.18em] group-hover:gap-2 transition-all">
                          Track <ChevronRight size={12} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* History */}
            <section>
              <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-6 uppercase font-bold">History</p>
              <div className="space-y-3">
                {pastOrders.map((order) => (
                  <div key={order._id} className="p-5 rounded-2xl border border-zinc-150 flex items-center justify-between bg-white/70">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-800">#{order.orderNumber || order._id.slice(-4)}</p>
                      <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="text-xs font-black tracking-tight">₹{order.total}</p>
                  </div>
                ))}
                {pastOrders.length === 0 && (
                  <p className="text-center py-6 text-[9px] text-zinc-300 uppercase tracking-widest font-bold italic">No past orders</p>
                )}
              </div>
            </section>

            {/* Bottom spacer to prevent content overlap with sticky bottom bar */}
            <div className="h-32" />
          </div>
        )}
      </main>

      {/* Bottom Sticky Bar for New Order & Sign Out */}
      {searchPhone && (
        <div className="fixed bottom-0 left-0 right-0 z-40 p-4 bg-linear-to-t from-[#FCFCFD] via-[#FCFCFD]/95 to-transparent pointer-events-none max-w-md mx-auto w-full">
          <div className="flex items-center gap-3 pointer-events-auto">
            <Link 
              href={`/Order/in/m/${tableId}`} 
              className="flex-1 py-4.5 bg-zinc-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-black active:scale-95 transition-all text-center shadow-lg shadow-zinc-950/15 cursor-pointer hover:scale-[1.01]"
            >
              New Order
            </Link>
            <button 
              onClick={handleLogout} 
              className="px-6 py-4.5 bg-white border border-zinc-200 text-zinc-550 rounded-2xl text-[9px] font-black uppercase tracking-wider hover:text-red-500 transition-colors shadow-xs active:scale-95 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
          {/* iOS safe area inset spacing */}
          <div className="pb-[env(safe-area-inset-bottom)]" />
        </div>
      )}

      {/* Dynamic Slide-Out Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 bg-zinc-950/20 backdrop-blur-xs flex items-end justify-center pointer-events-auto"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-full max-w-md bg-white rounded-t-[2.5rem] p-6 pb-10 flex flex-col gap-6 relative border-t border-zinc-150 shadow-[0_-12px_40px_rgba(9,9,11,0.06)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle Indicator */}
              <div className="w-12 h-1 bg-zinc-200 rounded-full mx-auto -mt-2 mb-2" />

              {/* Close Button */}
              <button
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate(15);
                  setMenuOpen(false);
                }}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-zinc-50 border border-zinc-150 flex items-center justify-center text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 active:scale-90 transition-all"
              >
                <X size={16} />
              </button>

              {/* Header Title */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] tracking-[0.25em] uppercase font-black text-red-600">
                  Magnet Club & Restro
                </span>
                <h2 className="text-2xl font-black uppercase tracking-wide text-zinc-800 font-heading">
                  Dine-In Options
                </h2>
              </div>

              {/* Seating Info Badge */}
              <div className=" pl-2 rounded-2xl flex items-center justify-between">
                <div className="flex flex-col items-start justify-between gap-3">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-zinc-450 tracking-wider">Connected Seating</p>
                    <p className="text-xs font-black text-zinc-750 uppercase tracking-wider">Table {formattedTableDisplay}</p>
                  </div>
                  <div className="cursor-pointer text-[10px] font-semibold text-red-600 uppercase tracking-wider" onClick={() => { if (navigator.vibrate) navigator.vibrate(30); setMenuOpen(false); router.push(`/Order/in/`); }}>Change The Table?</div>
                </div>
              </div>

              {/* Navigation Options List */}
              <div className="flex flex-col gap-2.5">
                {/* Option 1: Checkout Cart */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push(`/Order/in/m/${tableId}/c/${tableId}${reserveParam ? `?reserve=${reserveParam}` : ''}`);
                  }}
                  className="w-full p-2 rounded-2xl bg-zinc-50/50 hover:bg-zinc-50 active:bg-zinc-100/80  hover:border-red-500/20 flex items-center justify-between transition-all duration-300 group shadow-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl text-zinc-500 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white group-hover:shadow-[0_4px_12px_rgba(220,38,38,0.25)] transition-all duration-300">
                      <Salad size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold uppercase tracking-wide text-zinc-800 group-hover:text-red-600 transition-colors" style={{ fontFamily: "'Syncopate', sans-serif" }}>
                        Checkout Cart ({cartCount})
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={16} className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-600 transition-all duration-300" />
                </button>

                {/* Option 2: Active Order Status */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push("/Order/in/my-orders");
                  }}
                  className="w-full p-2 rounded-2xl bg-zinc-50/50 hover:bg-zinc-50 active:bg-zinc-100/80  hover:border-red-500/20 flex items-center justify-between transition-all duration-300 group shadow-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl text-zinc-500 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white group-hover:shadow-[0_4px_12px_rgba(220,38,38,0.25)] transition-all duration-300">
                      <Activity size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold uppercase tracking-wide text-zinc-800 group-hover:text-red-600 transition-colors" style={{ fontFamily: "'Syncopate', sans-serif" }}>
                        Active Order Status
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={16} className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-600 transition-all duration-300" />
                </button>

                {/* Option 3: My Order History */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push("/Order/my-orders");
                  }}
                  className="w-full p-2 rounded-2xl bg-zinc-50/50 hover:bg-zinc-50 active:bg-zinc-100/80  hover:border-red-500/20 flex items-center justify-between transition-all duration-300 group shadow-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl text-zinc-500 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white group-hover:shadow-[0_4px_12px_rgba(220,38,38,0.25)] transition-all duration-300">
                      <History size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold uppercase tracking-wide text-zinc-800 group-hover:text-red-600 transition-colors" style={{ fontFamily: "'Syncopate', sans-serif" }}>
                        My Order History
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={16} className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-600 transition-all duration-300" />
                </button>

                {/* Option 4: Take Me Home */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push("/");
                  }}
                  className="w-full p-2 rounded-2xl bg-zinc-50/50 hover:bg-zinc-50 active:bg-zinc-100/80  hover:border-red-500/20 flex items-center justify-between transition-all duration-300 group shadow-xs"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl text-zinc-500 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white group-hover:shadow-[0_4px_12px_rgba(220,38,38,0.25)] transition-all duration-300">
                      <Birdhouse size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold uppercase tracking-wide text-zinc-800 group-hover:text-red-600 transition-colors" style={{ fontFamily: "'Syncopate', sans-serif" }}>
                        Take Me Home
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={16} className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-600 transition-all duration-300" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
