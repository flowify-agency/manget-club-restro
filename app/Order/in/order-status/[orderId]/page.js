"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import {
  RefreshCw, StickyNote, Star, AlertCircle, 
  ChevronRight, ArrowLeft, Check, MapPin, 
  Clock, Package, ChefHat, MessageSquare, Phone,
  Menu, ShoppingBag, History, BookOpen, X, Home
} from "lucide-react";
import MenuItemImage from "@/app/components/MenuItemImage";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import Magnet from "@/app/components/Magnet";

const statusSteps = [
  { key: "pending", label: "Received", icon: Clock },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "ready", label: "Ready", icon: Package },
  { key: "completed", label: "Completed", icon: Check },
];

export default function OrderStatusPage() {
  const { orderId } = useParams();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Fetch order from MongoDB API
  const [orderFromDb, setOrderFromDb] = useState(undefined);
  const [retryCount, setRetryCount] = useState(0);
  
  useEffect(() => {
    if (!orderId || orderId === "demo") return;
    fetch(`/api/orders/${orderId}`)
      .then(r => r.json())
      .then(res => {
        if (res.success) setOrderFromDb(res.data);
        else setOrderFromDb(null);
      })
      .catch(() => setOrderFromDb(null));
  }, [orderId, retryCount]);

  // Poll for order status updates
  useEffect(() => {
    if (!orderId || orderId === "demo" || !orderFromDb || orderFromDb.status === 'completed') return;
    const interval = setInterval(() => {
      fetch(`/api/orders/${orderId}`)
        .then(r => r.json())
        .then(res => { if (res.success) setOrderFromDb(res.data); })
        .catch(() => {});
    }, 5000); 
    return () => clearInterval(interval);
  }, [orderId, orderFromDb?.status]);
  
  // Demo data if needed
  const demoOrder = orderId === "demo" ? {
    _id: "demo",
    createdAt: new Date(Date.now() - (10 * 60 * 1000)).toISOString(),
    orderNumber: "DEMO123",
    status: "preparing",
    tableId: "5",
    items: [
      { name: "Margherita Pizza", price: 299, quantity: 2, image: null },
      { name: "Caesar Salad", price: 199, quantity: 1, image: null }
    ],
    total: 797,
    depositUsed: 0,
    paymentMethod: "pay-counter",
    notes: "Extra cheese please"
  } : null;
  
  const order = demoOrder || orderFromDb;
  const cartContext = useCart();
  
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [rating, setRating] = useState(0);
  const [submittedRating, setSubmittedRating] = useState(false);

  // Load rating persistence from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && orderId) {
      const hasRated = localStorage.getItem(`rated_order_${orderId}`);
      if (hasRated === "true") {
        setSubmittedRating(true);
      }
    }
  }, [orderId]);
  
  const handleRefresh = () => {
    setIsRefreshing(true);
    setRetryCount(prev => prev + 1);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleReorder = () => {
    if (!order) return;
    order.items.forEach(item => {
      cartContext.addToCart(order.tableId, {
        menuItemId: item.menuItemId || item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      });
    });
    router.push(`/Order/in/m/${order.tableId}/c/${order.tableId}`);
  };

  if (order === undefined) {
    return (
     <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto selection:bg-red-50 flex flex-col overflow-hidden relative">
        <div className="loader-2" style={{margin:"auto"}}></div> 
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-dvh bg-white flex flex-col items-center justify-center px-8 text-center font-sans">
        <div className="w-16 h-16 rounded-full bg-zinc-50 flex items-center justify-center mb-6">
          <AlertCircle size={32} className="text-zinc-300" />
        </div>
        <h1 className="text-xl font-bold text-black mb-2 tracking-tight">Order Not Found</h1>
        <p className="text-sm text-zinc-500 mb-8 max-w-[240px]">We couldn't locate this order. Please check the link or contact staff.</p>
        <Link href="/Order/in/my-orders" className="w-full max-w-[240px] py-4 bg-black text-white rounded-2xl text-xs font-bold uppercase tracking-widest">
          View My Orders
        </Link>
      </div>
    );
  }

  if (order.status === "cancelled") {
    return (
      <div className="min-h-dvh bg-white text-black font-sans flex flex-col justify-between">
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
          <div className="max-w-md mx-auto px-6 h-20 flex items-center justify-between">
            <button onClick={() => router.back()} className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full hover:bg-zinc-50 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div className="text-center">
              <h1 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Order Status</h1>
              <p className="text-sm font-bold tracking-tight">#{order.orderNumber || order._id.slice(-4)}</p>
            </div>
            <div></div>
          </div>
        </header>

        <main className="max-w-md mx-auto px-6 py-12 flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center text-red-500 animate-pulse">
            <AlertCircle size={36} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-black">Order Cancelled</h2>
            <p className="text-sm text-zinc-500 mt-3 max-w-[280px] leading-relaxed">
              We are extremely sorry for that. We have cancelled your order. Please go and talk to Frontdesk.
            </p>
          </div>
          <button 
            onClick={() => router.push(`/Order/in/${order.tableId}`)} 
            className="w-full max-w-[240px] py-4 bg-black text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-zinc-900 transition-colors"
          >
            Back to Menu
          </button>
        </main>
      </div>
    );
  }

  const currentStepIndex = statusSteps.findIndex((s) => {
    if (s.key === "pending") return order.status === "pending" || order.status === "received";
    if (s.key === "ready") return order.status === "ready" || order.status === "served";
    return s.key === order.status;
  });
  const isCompleted = order.status === "completed";
  const progressPercentage = ((currentStepIndex + 1) / statusSteps.length) * 100;

  return (
    <div className="min-h-dvh bg-white text-black font-sans selection:bg-black selection:text-white">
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

      <main className="max-w-md mx-auto px-6 py-8">
        {/* Status Hero */}
        <div className="mb-12 text-center animate-scale-in">
          {/* Elegant Floating Order ID Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-50 border border-zinc-100 mb-6 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-950">
              Order #{order.orderNumber || order._id.slice(-4)}
            </span>
          </div>

          <div className="relative inline-block mb-6">
            <svg className="w-48 h-48 -rotate-90">
              <circle cx="96" cy="96" r="88" stroke="#f4f4f5" strokeWidth="2" fill="none" />
              <circle cx="96" cy="96" r="88" stroke="black" strokeWidth="2" fill="none" 
                strokeDasharray={`${2 * Math.PI * 88}`}
                strokeDashoffset={`${2 * Math.PI * 88 * (1 - progressPercentage / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-36 h-36 rounded-full overflow-hidden bg-zinc-50 flex items-center justify-center border border-zinc-100">
                {(order.status === "pending" || order.status === "received") && <video src="/assets/videos/cooking.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover opacity-80" />}
                {order.status === "preparing" && <video src="/assets/videos/prepare-food.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover opacity-80" />}
                {(order.status === "ready" || order.status === "served") && <video src="/assets/videos/pickup-order.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover opacity-80" />}
                {order.status === "completed" && <video src="/assets/videos/food-delivered.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover opacity-80" />}
              </div>
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-1 uppercase tracking-wider">
            {statusSteps[currentStepIndex].label}
          </h2>
          <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-medium">
            {Math.round(progressPercentage)}% Complete
          </p>
        </div>

        {/* Timeline */}
        <div className="mb-12 space-y-6">
          {statusSteps.map((step, idx) => {
            const isActive = idx <= currentStepIndex;
            const isLast = idx === statusSteps.length - 1;
            const Icon = step.icon;
            
            return (
              <div key={step.key} className="flex items-start gap-4 relative">
                {!isLast && (
                  <div className={`absolute left-5 top-10 w-px h-6 ${idx < currentStepIndex ? 'bg-black' : 'bg-zinc-100'}`} />
                )}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isActive ? 'bg-black text-white' : 'bg-zinc-50 text-zinc-300'}`}>
                  <Icon size={18} />
                </div>
                <div className="pt-2.5">
                  <p className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-black' : 'text-zinc-300'}`}>
                    {step.label}
                  </p>
                  {isActive && idx === currentStepIndex && !isCompleted && (
                    <div className="loader-3"></div>
                  )}
                  {idx < currentStepIndex && (
                    <p className="text-[10px] text-emerald-500 mt-0.5 font-bold uppercase tracking-tighter">Done</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bill Summary */}
        <div className="mb-12">
          <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-6 uppercase font-bold">Order Summary</p>
          <div className="space-y-4">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between group py-1">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center shrink-0">
                    <p className="text-[10px] font-bold text-black">{item.quantity}x</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-black uppercase tracking-tight group-hover:underline decoration-zinc-200 decoration-1 underline-offset-4">{item.name}</p>
                    <p className="text-[9px] text-zinc-400 font-medium mt-0.5 tracking-wider">₹{item.price} per unit</p>
                  </div>
                </div>
                <p className="text-[11px] font-bold tracking-tighter text-black">₹{item.price * item.quantity}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-100 space-y-3">
            <div className="flex justify-between items-center text-zinc-500 text-xs">
              <p>Subtotal</p>
              <p>₹{order.total}</p>
            </div>
            {order.notes && (
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100 italic">
                <p className="text-[10px] text-zinc-500 flex items-start gap-2">
                  <StickyNote size={12} className="mt-0.5 flex-shrink-0" />
                  "{order.notes}"
                </p>
              </div>
            )}
            <div className="flex justify-between items-center pt-2">
              <p className="text-sm font-bold uppercase tracking-widest">Total Paid</p>
              <p className="text-xl font-bold tracking-tighter">₹{order.total}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3">
         
            <button className="py-4 rounded-2xl bg-zinc-50 text-black text-[10px] font-bold uppercase tracking-widest border border-zinc-100 flex items-center justify-center gap-2 hover:bg-zinc-100 transition-all w-full">
              <Phone size={14} /> Call Staff
            </button>
          </div>
          <button onClick={handleReorder} className="w-full py-5 bg-black text-white rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] shadow-lg shadow-black/5 hover:scale-[0.98] transition-all">
            Order Again
          </button>
        </div>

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
                    <p className="text-xs font-black text-zinc-900 uppercase">Table {order.tableId}</p>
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
                    router.push(`/Order/in/m/${order.tableId}`);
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

      {/* Completed Order Cinematic Overlay */}
      <AnimatePresence>
        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-100 bg-white flex flex-col justify-between"
          >
            {/* Header */}
            <header className="shrink-0 px-6 py-4 flex items-center justify-between border-b border-zinc-100 bg-white sticky top-0">
              <div className="flex flex-col">
                <span className="block text-2xl font-black tracking-[0.16em] text-zinc-950 uppercase leading-none font-sans select-none">
                  MANGET
                </span>
                <span className="block text-[8px] font-bold tracking-[0.25em] text-zinc-400 uppercase mt-1 font-sans select-none">
                  CLUB & RESTRO
                </span>
              </div>
              
              {/* Order ID Badge on the far right */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full  shadow-sm select-none">
                {/* <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> */}
                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-zinc-950">
                   #{order.orderNumber || order._id.slice(-4)}
                </span>
              </div>
            </header>

            <main className="flex-1 max-w-md w-full mx-auto px-6 py-8 flex flex-col justify-center items-center text-center">
              {/* Cinematic Green Tick Animation */}
              <div className="relative mb-8">
                {/* Outer concentric pulsing glow rings */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: [1, 1.25, 1], opacity: [0.15, 0, 0.15] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="absolute inset-[-20px] rounded-full bg-emerald-500/10 pointer-events-none"
                />
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.05, 0.25] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut", delay: 0.5 }}
                  className="absolute inset-[-10px] rounded-full bg-emerald-500/15 pointer-events-none"
                />
                {/* Main green circle */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 15, stiffness: 180, delay: 0.2 }}
                  className="w-24 h-24 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-100 text-emerald-500"
                >
                  <motion.svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    className="w-10 h-10"
                  >
                    <motion.path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
                    />
                  </motion.svg>
                </motion.div>
              </div>

              {/* Title & Message */}
              <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-900 mb-2">
                Order Completed!
              </h2>
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-10 max-w-[280px]">
                Order {order.orderNumber || order._id.slice(-4)} has been served. Thank you for dining with us!
              </p>

              {/* Rate Us Widget */}
              <div className="w-full bg-zinc-50 border border-zinc-100 p-6 rounded-3xl mb-8">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-4">
                  Rate Your Experience
                </p>
                
                {submittedRating ? (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-xs font-black uppercase tracking-wider text-emerald-500 animate-pulse mt-2"
                  >
                    Thank you for your rating! ⭐
                  </motion.p>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => {
                          if (navigator.vibrate) navigator.vibrate(35);
                          setRating(star);
                          setSubmittedRating(true);

                          // Persist rating state locally
                          try {
                            localStorage.setItem(`rated_order_${orderId}`, "true");
                          } catch (e) {}

                          // Post review to MongoDB
                          fetch('/api/reviews', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              restaurantId: 'manget',
                              tableId: order.tableId,
                              tableNumber: parseInt(order.tableId) || 0,
                              enjoyed: star >= 4,
                              feedback: `${star} Star Rating for Order #${order.orderNumber || order._id.slice(-4)}`
                            })
                          }).catch(() => {});
                        }}
                        className="p-1 transition-transform active:scale-125 hover:scale-110"
                      >
                        <Star
                          size={32}
                          className={`transition-colors ${
                            rating >= star
                              ? "text-amber-400 fill-amber-400 stroke-amber-500"
                              : "text-zinc-300 fill-transparent"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="w-full flex flex-col gap-3">
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(50);
                    handleReorder();
                  }}
                  className="w-full py-5 bg-zinc-950 hover:bg-black active:scale-[0.98] text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-md shadow-zinc-100 flex items-center justify-center gap-2"
                >
                  Order Again <RefreshCw size={12} />
                </button>
                
                <Link
                  href={`/Order/in/m/${order.tableId}`}
                  className="w-full py-4 border border-zinc-200 hover:bg-zinc-50 active:scale-[0.98] text-zinc-800 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all text-center"
                >
                  Back to Menu
                </Link>
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
      </main>
    </div>
  );
}

function OdometerNumber({ value }) {
  return <span>{value}</span>;
}
