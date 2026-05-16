"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  CheckCircle, ChefHat, Clock, Package, 
  ChevronRight, ArrowLeft, ArrowRight, User
} from "lucide-react";
import MenuItemImage from "@/app/components/MenuItemImage";

const statusConfig = {
  pending: { label: "Received", icon: Clock },
  preparing: { label: "Preparing", icon: ChefHat },
  ready: { label: "Ready", icon: Package },
  completed: { label: "Done", icon: CheckCircle },
};

export default function MyOrdersPage() {
  const router = useRouter();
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
      <div className="min-h-dvh bg-white flex flex-col items-center justify-center text-black font-sans">
        <div className="w-6 h-6 border-t border-black rounded-full animate-spin mb-4"></div>
      </div>
    );
  }

  // No phone number stored - show minimalist login
  if (!searchPhone) {
    return (
      <div className="min-h-dvh bg-white px-8 flex flex-col justify-center font-sans text-black">
        <div className="max-w-sm mx-auto w-full">
          <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center mb-8">
            <User size={24} className="text-black" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight mb-2">Track Your Orders</h1>
          <p className="text-sm text-zinc-400 mb-10 leading-relaxed font-medium">Enter your phone number to see your order history and live status.</p>
          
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
              className="w-full py-5 bg-black text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-black/10 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              Continue <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeOrders = orders?.filter(o => o.status !== "completed") || [];
  const pastOrders = orders?.filter(o => o.status === "completed") || [];

  return (
    <div className="min-h-dvh bg-white text-black font-sans">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-6 h-20 flex items-center justify-between">
        <button onClick={() => router.back()} className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full hover:bg-zinc-50 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-[10px] font-bold uppercase tracking-[0.3em] text-black">My Orders</h1>
        {/* <button onClick={handleLogout} className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Logout</button> */}
      </header>

      <main className="max-w-md mx-auto px-6 py-8">
        {/* Active Orders */}
        <section className="mb-12">
          <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-6 uppercase font-bold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Active Orders
          </p>
          
          {activeOrders.length === 0 ? (
            <div className="p-10 text-center rounded-3xl border border-dashed border-zinc-200">
              <p className="text-xs text-zinc-400 font-medium italic">No active orders right now.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => (
                <Link key={order._id} href={`/Order/in/order-status/${order._id}`} className="block p-6 rounded-2xl border border-zinc-100 bg-zinc-50 hover:bg-white hover:border-black hover:shadow-xl transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-black">Order #{order.orderNumber || order._id.slice(-4)}</p>
                      <p className="text-[10px] text-zinc-400 font-medium mt-1">Table {order.tableId} • {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="px-3 py-1 bg-black text-white rounded-full text-[8px] font-bold uppercase tracking-widest">
                      {order.status}
                    </div>
                  </div>
                  <div className="mb-4">
                    <p className="text-[10px] text-zinc-400 font-medium tracking-wider">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'} • {order.items.map(i => i.name).join(', ')}
                    </p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-bold tracking-tight">₹{order.total}</p>
                    <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest group-hover:gap-2 transition-all">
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
              <div key={order._id} className="p-5 rounded-2xl border border-zinc-100 flex items-center justify-between opacity-60">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">#{order.orderNumber || order._id.slice(-4)}</p>
                  <p className="text-[10px] text-zinc-400 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <p className="text-xs font-bold tracking-tight">₹{order.total}</p>
              </div>
            ))}
            {pastOrders.length === 0 && (
              <p className="text-center py-6 text-[10px] text-zinc-300 uppercase tracking-widest font-medium italic">No past orders</p>
            )}
          </div>
        </section>

        <Link href="/Order/in/m/1" className="mt-12 w-full py-5 border border-black text-black rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-all">
          New Order
        </Link>
      </main>
    </div>
  );
}
