"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  CheckCircle, ChefHat, Clock, Package, 
  ChevronRight, ArrowLeft, ArrowRight, User,
  Menu, ShoppingBag, History, BookOpen, X, Home
} from "lucide-react";
import MenuItemImage from "@/app/components/MenuItemImage";
import { motion, AnimatePresence } from "motion/react";
import Magnet from "@/app/components/Magnet";

const statusConfig = {
  pending: { label: "Received", icon: Clock },
  preparing: { label: "Preparing", icon: ChefHat },
  ready: { label: "Ready", icon: Package },
  completed: { label: "Done", icon: CheckCircle },
};

export default function MyOrdersPage() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [searchPhone, setSearchPhone] = useState("");
  const [orders, setOrders] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [phoneError, setPhoneError] = useState("");
  
  // Check localStorage for stored phone on mount
  useEffect(() => {
    const storedPhone = localStorage.getItem('customerPhone');
    if (storedPhone) {
      setSearchPhone(storedPhone);
    } else {
      setIsLoading(false);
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
        if (res.success) setOrders(res.data);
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
         <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto selection:bg-red-50 flex flex-col overflow-hidden relative">
        <div className="loader-2" style={{margin:"auto"}}></div> 
      </div>
    );
  }

  const activeOrders = orders?.filter(o => o.status !== "completed") || [];
  const pastOrders = orders?.filter(o => o.status === "completed") || [];

  return (
    <div className="min-h-dvh bg-white text-black font-sans flex flex-col">
      {/* Header */}
      <header className="shrink-0 z-40 bg-white/90 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-zinc-100 sticky top-0">
        <div className="flex flex-col">
          <Magnet padding={50} magnetStrength={2}>
            <Link href="/">
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block cursor-pointer"
              >
                <span className="block text-2xl font-black tracking-[0.16em] text-zinc-950 uppercase leading-none font-sans select-none">
                  MANGET
                </span>
                <span className="block text-[8px] font-bold tracking-[0.25em] text-zinc-400 uppercase mt-1 font-sans select-none">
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
            className="w-10 h-10 rounded-xl bg-transparent text-zinc-950 flex items-center justify-center active:scale-90 hover:bg-zinc-50 transition-all cursor-pointer shrink-0"
            aria-label="Open Menu"
          >
            <Menu size={22} className="text-zinc-950" />
          </button>
        </Magnet>
      </header>

      <main className="flex-1 max-w-md w-full mx-auto px-6 py-8 flex flex-col justify-center">
        {!searchPhone ? (
          <div className="w-full py-8">
            <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center mb-8 shadow-sm">
              <User size={20} className="text-black" />
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-2 text-zinc-900">Track Your Orders</h1>
            <p className="text-[10px] text-zinc-400 mb-10 leading-relaxed font-bold uppercase tracking-[0.18em]">
              Enter your phone number to see your order history and live status.
            </p>
            
            <div className="space-y-4">
              <div className={`flex items-center bg-zinc-50 border transition-all duration-300 rounded-2xl overflow-hidden focus-within:bg-white focus-within:border-black focus-within:shadow-xl focus-within:shadow-black/5 ${phoneError ? 'border-red-500' : 'border-zinc-100'}`}>
                <span className="pl-5 pr-3 text-sm text-zinc-400 font-bold tracking-wider border-r border-zinc-200">+91</span>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => { setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10)); setPhoneError(''); }}
                  placeholder="00000 00000"
                  className="flex-1 bg-transparent px-4 py-5 text-sm font-bold tracking-widest outline-none placeholder:text-zinc-300"
                />
              </div>
              {phoneError && <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider ml-1">{phoneError}</p>}
              
              <button 
                onClick={handleLookup}
                className="w-full py-5 bg-black text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-black/10 active:scale-95 transition-all flex items-center justify-center gap-2 hover:scale-[0.98]"
              >
                Continue <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-12">
            {/* Active Orders */}
            <section>
              <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-6 uppercase font-bold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse"></span>
                Active Orders
              </p>
              
              {activeOrders.length === 0 ? (
                <div className="p-10 text-center rounded-3xl border border-dashed border-zinc-200">
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest italic">No active orders right now.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeOrders.map((order) => (
                    <Link key={order._id} href={`/Order/in/order-status/${order._id}`} className="block p-6 rounded-2xl border border-zinc-100 bg-zinc-50 hover:bg-white hover:border-black hover:shadow-xl transition-all group">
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
                  <div key={order._id} className="p-5 rounded-2xl border border-zinc-100 flex items-center justify-between bg-zinc-50/50">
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

            {/* Switch Account */}
            <div className="pt-8 border-t border-zinc-100 flex flex-col gap-4">
              <Link href="/Order/in/m/1" className="w-full py-5 bg-zinc-950 text-white rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-black transition-all">
                New Order
              </Link>
              <button 
                onClick={handleLogout} 
                className="w-full py-4 text-center text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-red-500 transition-colors"
              >
                Sign Out (+91 {searchPhone.slice(-10)})
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Dynamic Slide-Out Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 bg-zinc-950/60 backdrop-blur-md flex items-end justify-center pointer-events-auto"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-full max-w-md bg-white rounded-t-[2.5rem] p-8 pb-10 flex flex-col gap-6 relative border-t border-zinc-100 shadow-[0_-12px_40px_rgba(0,0,0,0.15)]"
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
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-500 active:scale-90 hover:text-black transition-all"
              >
                <X size={16} />
              </button>

              {/* Header Title */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] tracking-[0.25em] uppercase font-black text-red-500">
                  Magnet Restro
                </span>
                <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-900">
                  Dine-In Options
                </h2>
              </div>

              {/* Seating Info Badge */}
              <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center text-white">
                    <span className="text-xs font-black">#</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Connected Seating</p>
                    <p className="text-xs font-black text-zinc-900 uppercase">Table {orders?.[0]?.tableId || "1"}</p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-[9px] font-black uppercase tracking-wider animate-pulse">
                  Live Sync
                </div>
              </div>

              {/* Navigation Options List */}
              <div className="flex flex-col gap-2.5">
                {/* Option 1: Main Menu */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push(`/Order/in/m/${orders?.[0]?.tableId || "1"}`);
                  }}
                  className="w-full p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-100/60 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center group-hover:bg-red-500 transition-colors">
                      <BookOpen size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:text-red-500 transition-colors">
                        Browse Menu
                      </p>
                      <p className="text-[9px] font-medium text-zinc-400 mt-0.5">
                        Back to main dishes, starters, and drinks selection
                      </p>
                    </div>
                  </div>
                  <span className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-500 transition-all font-black text-sm">→</span>
                </button>

                {/* Option 2: All Orders */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push("/Order/in/my-orders");
                  }}
                  className="w-full p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-100/60 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-colors">
                      <ShoppingBag size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:text-red-500 transition-colors">
                        All Orders
                      </p>
                      <p className="text-[9px] font-medium text-zinc-400 mt-0.5">
                        Track live preparation and view past dining history
                      </p>
                    </div>
                  </div>
                  <span className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-500 transition-all font-black text-sm">→</span>
                </button>

                {/* Option 3: Take Me Home */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push("/");
                  }}
                  className="w-full p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-100/60 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center group-hover:bg-red-500 transition-colors">
                      <Home size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:text-red-500 transition-colors">
                        Take Me Home
                      </p>
                      <p className="text-[9px] font-medium text-zinc-400 mt-0.5">
                        Back to main landing page and reservations
                      </p>
                    </div>
                  </div>
                  <span className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-500 transition-all font-black text-sm">→</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
