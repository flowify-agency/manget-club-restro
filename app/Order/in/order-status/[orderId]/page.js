"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import {
  RefreshCw, StickyNote, Star, AlertCircle, 
  ChevronRight, ArrowLeft, Check, MapPin, 
  Clock, Package, ChefHat, MessageSquare, Phone
} from "lucide-react";
import MenuItemImage from "@/app/components/MenuItemImage";
import Image from "next/image";

const statusSteps = [
  { key: "pending", label: "Received", icon: Clock },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "ready", label: "Ready", icon: Package },
  { key: "completed", label: "Completed", icon: Check },
];

export default function OrderStatusPage() {
  const { orderId } = useParams();
  const router = useRouter();
  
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
      <div className="min-h-dvh bg-white flex flex-col items-center justify-center text-black font-sans">
        <div className="w-6 h-6 border-t border-black rounded-full animate-spin mb-4"></div>
        <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-400 font-light">Loading Order</div>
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
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-md mx-auto px-6 h-20 flex items-center justify-between">
          <button onClick={() => router.back()} className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full hover:bg-zinc-50 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="text-center">
            <h1 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Order Status</h1>
            <p className="text-sm font-bold tracking-tight">#{order.orderNumber || order._id.slice(-4)}</p>
          </div>
          <button onClick={handleRefresh} className={`w-10 h-10 -mr-2 flex items-center justify-center rounded-full hover:bg-zinc-50 transition-colors ${isRefreshing ? 'animate-spin' : ''}`}>
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-8">
        {/* Status Hero */}
        <div className="mb-12 text-center animate-scale-in">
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
                    <p className="text-[10px] text-zinc-400 mt-0.5 font-medium animate-pulse">In Progress...</p>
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

      </main>
    </div>
  );
}

function OdometerNumber({ value }) {
  return <span>{value}</span>;
}
