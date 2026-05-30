"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { motion, AnimatePresence } from "motion/react";
import Magnet from "@/app/components/Magnet";
import AnimatedList from "@/app/components/AnimatedList";
import { Search, X, Menu, ShoppingBag, History, BookOpen, Home, ArrowRight, ListOrdered, Birdhouse, Salad, Activity } from "lucide-react";
import "../../dine-in.css";

const LoadMoreSentinel = ({ onLoadMore }) => {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        onLoadMore();
      }
    }, { threshold: 0.1 });

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [onLoadMore]);

  return (
    <div ref={sentinelRef} className="h-14 flex items-center justify-center py-4">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-bounce mx-0.5" />
      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-bounce mx-0.5" style={{ animationDelay: '0.15s' }} />
      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-bounce mx-0.5" style={{ animationDelay: '0.3s' }} />
    </div>
  );
};

export default function MobileMenuPage() {
  const { tableId } = useParams();
  const router = useRouter();
  const cartContext = useCart();

  // Clean and format tableId for display (handles url encoding & strip redundant prefix)
  const formattedTableDisplay = useMemo(() => {
    if (!tableId) return "";
    try {
      const decoded = decodeURIComponent(tableId);
      // Remove any leading 'table' (case-insensitive) followed by spaces or dashes
      return decoded.replace(/^table[\s-_]*/i, "").trim();
    } catch (e) {
      return tableId.replace(/^table[\s-_]*/i, "").trim();
    }
  }, [tableId]);

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Progressive loading: start with 20 items, load 25 more at a time to prevent DOM/Framer Motion lag
  const [visibleCount, setVisibleCount] = useState(20);

  // Reset visible items count when filters change
  useEffect(() => {
    setVisibleCount(20);
  }, [activeCategory, searchTerm]);

  const [reserveParam, setReserveParam] = useState(null);
  const [activeReservation, setActiveReservation] = useState(null);
  const [showInterceptModal, setShowInterceptModal] = useState(false);
  const [verificationStep, setVerificationStep] = useState(1); // 1 = Is it you?, 2 = Enter Phone Number
  const [verifyPhone, setVerifyPhone] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const listRef = useRef(null);

  // Initialize cart
  useEffect(() => {
    if (tableId) {
      cartContext.initializeCart(tableId);
    }
  }, [tableId, cartContext]);

  // Fetch menu
  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setMenuItems(data.data || []);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Initialize reservation intercept checks
  useEffect(() => {
    if (!tableId) return;

    const params = new URLSearchParams(window.location.search);
    const resVal = params.get('reserve') || params.get('r');
    if (resVal) {
      setReserveParam(resVal);
      return;
    }

    const checkReservations = async () => {
      try {
        const decodedTableId = decodeURIComponent(tableId);
        const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local format
        const res = await fetch(`/api/reservations?bookingType=table&date=${todayStr}`);
        const data = await res.json();
        
        if (data.success && data.reservations) {
          const match = data.reservations.find(r => {
            if (r.status === 'cancelled' || !r.tableNumber) return false;
            const normDb = r.tableNumber.toLowerCase().replace(/\s+/g, '').replace(/^table/, '').replace(/^0+/, '') || '0';
            const normUrl = decodedTableId.toLowerCase().replace(/\s+/g, '').replace(/^table/, '').replace(/^0+/, '') || '0';
            return normDb === normUrl;
          });
          
          if (match) {
            setActiveReservation(match);
            setShowInterceptModal(true);
          }
        }
      } catch (err) {
        console.error("Error checking table reservation:", err);
      }
    };

    checkReservations();
  }, [tableId]);

  const triggerConfetti = () => {
    if (typeof window === 'undefined') return;
    const colors = ['#FF4B60', '#FFD700', '#00E5FF', '#39FF14', '#FF007F', '#9D00FF'];
    const confettiCount = 80;

    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.style.position = 'fixed';
      confetti.style.zIndex = '99999';
      confetti.style.width = Math.random() * 8 + 5 + 'px';
      confetti.style.height = Math.random() * 8 + 5 + 'px';
      confetti.style.left = window.innerWidth / 2 + 'px';
      confetti.style.top = window.innerHeight / 2 + 'px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      confetti.style.pointerEvents = 'none';
      document.body.appendChild(confetti);

      const angle = (Math.PI * 2 * i) / confettiCount;
      const velocity = 3 + Math.random() * 5;
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      let velX = Math.cos(angle) * velocity;
      let velY = Math.sin(angle) * velocity - 3;

      const animate = () => {
        x += velX;
        y += velY;
        velY += 0.12; // Gravity
        confetti.style.left = x + 'px';
        confetti.style.top = y + 'px';
        confetti.style.transform = `rotate(${x}deg)`;
        confetti.style.opacity = Math.max(0, 1 - (y - window.innerHeight / 2) / 300);

        if (y < window.innerHeight + 100 && x > -50 && x < window.innerWidth + 50) {
          requestAnimationFrame(animate);
        } else {
          try {
            if (confetti.parentNode) {
              confetti.parentNode.removeChild(confetti);
            }
          } catch (e) {}
        }
      };
      animate();
    }
  };

  const handleVerifyReservation = () => {
    if (!activeReservation) return;
    setVerifyError("");
    
    const normalizedInput = verifyPhone.replace(/\D/g, '');
    const normalizedDb = activeReservation.phone.replace(/\D/g, '');
    
    if (normalizedInput.length !== 10) {
      setVerifyError("Please enter a valid 10-digit number.");
      return;
    }
    
    if (normalizedDb.endsWith(normalizedInput)) {
      setReserveParam(normalizedInput);
      setVerificationStep(3);
      triggerConfetti();
      
      if (typeof window !== 'undefined') {
        const newUrl = `${window.location.pathname}?reserve=${normalizedInput}`;
        window.history.replaceState(null, '', newUrl);
      }
      
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    } else {
      setVerifyError("Incorrect phone number. Please try again.");
      if (navigator.vibrate) navigator.vibrate(200);
    }
  };

  const handleTestReservationIntercept = () => {
    setActiveReservation({
      name: "John Doe",
      timeSlot: "8:00 PM - 10:00 PM",
      phone: "9876543210",
      guestsCount: 2, // 2 * ₹200 = ₹400 credit
      tableNumber: decodeURIComponent(tableId || "Table 01")
    });
    setVerificationStep(1);
    setVerifyPhone("");
    setVerifyError("");
    setShowInterceptModal(true);
    setMenuOpen(false);
  };



  const cart = cartContext.getCart(tableId) || [];
  const cartCount = cartContext.getCartCount(tableId) || 0;
  const cartTotal = cartContext.getCartTotal(tableId) || 0;

  const userCredits = useMemo(() => {
    if (!reserveParam || !activeReservation) return 0;
    return (activeReservation.guestsCount || 2) * 200;
  }, [reserveParam, activeReservation]);

  const getItemQuantity = (id) => cart.find(i => i.menuItemId === id)?.quantity || 0;

  const handleAdd = (e, item) => {
    e.stopPropagation();
    cartContext.addToCart(tableId, {
      menuItemId: item._id,
      name: item.name,
      price: item.price,
      image: item.image || item.imageUrl,
    });

    // Deep Analytics: record both item click/view and cart-add events in background
    try {
      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'view', menuItemId: item._id })
      }).catch(() => {});

      fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'cart-add', menuItemId: item._id })
      }).catch(() => {});
    } catch (anErr) {}

    if (navigator.vibrate) navigator.vibrate(50);
  };

  const handleUpdate = (e, id, newQty) => {
    e.stopPropagation();
    cartContext.updateQuantity(tableId, id, newQty);
    if (navigator.vibrate) navigator.vibrate(30);
  };

  // Prepare categories
  const categoriesMap = useMemo(() => {
    return menuItems.reduce((acc, item) => {
      const cat = item.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});
  }, [menuItems]);

  const allCategories = ["All", ...Object.keys(categoriesMap)];

  // Flatten items for AnimatedList
  const flatItems = useMemo(() => {
    const flattened = [];
    const lowerSearch = searchTerm.toLowerCase().trim();
    let itemsAdded = 0;
    let hasMore = false;

    const entries = Object.entries(categoriesMap);
    for (const [category, items] of entries) {
      // 1. Filter items by category first if needed
      if (activeCategory !== "All" && activeCategory !== category) continue;

      // 2. Filter items by search term and availability
      const filteredItems = items.filter(item => 
        item.isAvailable !== false && (
          item.name.toLowerCase().includes(lowerSearch) || 
          (item.description && item.description.toLowerCase().includes(lowerSearch))
        )
      );

      if (filteredItems.length === 0) continue;

      const itemsToRender = [];
      for (const item of filteredItems) {
        if (itemsAdded < visibleCount) {
          itemsToRender.push(item);
          itemsAdded++;
        } else {
          hasMore = true;
        }
      }

      if (itemsToRender.length > 0) {
        flattened.push({
          type: 'category',
          title: category,
          id: `cat-${category}`
        });

        itemsToRender.forEach(item => {
          flattened.push({
            type: 'item',
            data: item,
            id: item._id
          });
        });
      }

      if (hasMore) break;
    }

    if (hasMore) {
      flattened.push({
        type: 'load-more',
        id: 'load-more-btn'
      });
    }

    // Add spacer to scroll past sticky bottom bars
    flattened.push({
      type: 'spacer',
      id: 'bottom-spacer'
    });

    return flattened;
  }, [categoriesMap, activeCategory, searchTerm, visibleCount]);

  const scrollToCategory = (category) => {
    setActiveCategory(category);
    if (navigator.vibrate) navigator.vibrate(20);
    // When category changes, the flatItems array gets rebuilt. 
    // The AnimatedList will animate them in automatically!
    if (listRef.current) {
      listRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="h-dvh bg-[#FCFCFD] text-[#09090b] font-sans max-w-md mx-auto selection:bg-red-500/10 flex flex-col overflow-hidden relative">
        <div className="dine-menu-grid" />
        <div className="scanner-glow-bg" />

        {/* Skeleton Navbar */}
        <header className="shrink-0 z-40 bg-white/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between border-b border-zinc-100">
          <div className="flex flex-col">
            <div className="inline-block">
              <span className="block text-2xl londrina-shadow-regular tracking-[0.16em] text-zinc-900 uppercase leading-none londrina-shadow-regular select-none">
                MANGET
              </span>
              <span className="block text-[8px] font-bold tracking-[0.25em] text-zinc-400 uppercase mt-1 font-sans select-none">
                CLUB & RESTRO
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-200/60 flex items-center justify-center shrink-0 animate-pulse" />
        </header>

        {/* Skeleton Search Bar */}
        <div className="px-6 py-3.5 bg-[#FCFCFD]/60 backdrop-blur-md border-b border-zinc-100 shrink-0">
          <div className="w-full h-11 bg-zinc-50 border-2 border-red-500/5 rounded-2xl animate-pulse flex items-center pl-4">
            <div className="w-3.5 h-3.5 rounded-full bg-red-500/10" />
            <div className="ml-3 h-2 w-32 bg-zinc-200 rounded" />
          </div>
        </div>

        {/* Skeleton Menu Items List */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Category Header 1 */}
          <div className="px-2 pt-2 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-zinc-300 animate-pulse shrink-0" />
            <div className="h-3 w-24 bg-zinc-200 animate-pulse rounded" />
            <div className="h-px bg-zinc-100 flex-1" />
          </div>

          {/* 3 Skeleton Cards for Category 1 */}
          {[1, 2, 3].map((n) => (
            <div
              key={`sc-1-${n}`}
              className="p-3 rounded-2xl bg-white border border-zinc-100 shadow-sm flex items-center gap-4 animate-pulse"
            >
              <div className="w-16 h-16 rounded-xl bg-zinc-50 border border-zinc-100 shrink-0 animate-pulse" />
              <div className="flex-1 min-w-0">
                <div className="h-3 w-28 bg-zinc-200 rounded mb-2" />
                <div className="h-2 w-5/6 bg-zinc-100 rounded mb-2" />
                <div className="h-2.5 w-12 bg-zinc-200 rounded" />
              </div>
              <div className="w-6 h-6 rounded-full bg-zinc-100 shrink-0 animate-pulse" />
            </div>
          ))}
        </div>

        {/* Skeleton Bottom Categories Bar */}
        <div className="border-t border-zinc-100 bg-white/95 backdrop-blur-xl shrink-0 p-2.5 flex items-center gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={`sc-cat-${n}`}
              className="h-8 w-16 bg-zinc-50 border border-zinc-100 rounded-xl animate-pulse shrink-0"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh bg-[#FCFCFD] text-[#09090b] font-sans max-w-md mx-auto selection:bg-red-500/10 flex flex-col overflow-hidden relative">
      <div className="dine-menu-grid" />
      <div className="scanner-glow-bg" />

      {/* Navbar */}
      <header className="shrink-0 z-40 bg-white/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between border-b border-zinc-100">
        <div className="flex flex-col">
          <Magnet padding={50} magnetStrength={2}>
            <Link href="/">
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block cursor-pointer"
              >
                <span className="block text-2xl tracking-[0.16em] text-zinc-900 uppercase leading-none font-black font-sans  select-none">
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

      {/* Search Bar */}
      <div className="px-4 py-2.5 border-2 border-red-500 bg-white/90 backdrop-blur-xl border-b border-zinc-100 shrink-0">
        <div className="relative flex items-center group">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search size={14} className="text-zinc-400 group-focus-within:text-red-500 transition-colors duration-200" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search dishes or categories..."
            className="block w-full pl-9 pr-9 py-2 bg-zinc-100/60 focus:bg-zinc-100/90 border border-transparent focus:border-zinc-200/40 rounded-xl text-xs text-zinc-800 placeholder:text-zinc-400 focus:outline-none transition-all duration-200"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-3 flex items-center"
            >
              <X size={14} className="text-zinc-400 hover:text-red-500 transition-colors duration-200" />
            </button>
          )}
        </div>
      </div>

      {/* Menu Content (AnimatedList container) */}
      <div className="flex-1 relative overflow-hidden bg-[#FCFCFD]">
        <AnimatedList
          items={flatItems}
          listRef={listRef}
          displayScrollbar={false}
          className="h-full w-full absolute inset-0 animate-in fade-in duration-500"
          itemClassName="bg-transparent mb-0 p-0 hover:bg-transparent" // override default item styles
          renderItem={(item) => {
            if (item.type === 'category') {
              return (
                <div className="px-6 pt-6 pb-2">
                  <h2 className="text-[13px] tracking-[0.2em] uppercase text-zinc-800 font-extrabold flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                    {item.title}
                    <div className="h-px bg-linear-to-r from-red-500/30 via-amber-500/20 to-transparent flex-1"></div>
                  </h2>
                </div>
              );
            }

            if (item.type === 'item') {
              const data = item.data;
              const qty = getItemQuantity(data._id);
              const hasImage = data.image || data.imageUrl;

              return (
                <div 
                  onClick={(e) => handleAdd(e, data)} 
                  className={`mx-4 my-1.5 p-3 rounded-[10px] transition-all duration-300 flex items-stretch gap-3.5 active:scale-[0.98] cursor-pointer ${
                    qty > 0 
                      ? 'border border-red-500/25 bg-[#FFFDFD] shadow-[0_6px_20px_rgba(239,68,68,0.04)]' 
                      : 'bg-white   hover:border-red-500/20'
                  }`}
                >
                  {/* Left: Food Image or Professional Text Placeholder */}
                  <div className="w-16 h-16 rounded-[10px] overflow-hidden bg-zinc-50 border border-zinc-100 shrink-0 relative flex items-center justify-center">
                    {hasImage ? (
                      <img 
                        src={data.image || data.imageUrl} 
                        alt={data.name} 
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-115"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-50 px-1 text-center">
                        <span className="text-[7px] font-black tracking-widest text-zinc-400 uppercase leading-none">
                          No Image
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Center: Info Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div>
                      {/* Indian Food Standard Veg/Non-Veg outlines */}
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`w-3.5 h-3.5 border flex items-center justify-center shrink-0 rounded-[3px] ${
                          data.isVeg 
                            ? 'border-emerald-500/40 bg-emerald-500/5' 
                            : 'border-rose-500/40 bg-rose-500/5'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            data.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                          }`} />
                        </span>
                        <span className={`text-[7.5px] font-black uppercase tracking-widest ${
                          data.isVeg ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {data.isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      </div>
                      <h3 className="text-[11px] font-extrabold tracking-wide text-zinc-900 uppercase mb-0.5 leading-snug">
                        {data.name}
                      </h3>
                   
                    </div>
                    {/* Gold Pricing standard below description */}
                    <div className="text-[10px] font-black text-amber-700 mt-1">
                      ₹{data.price}
                    </div>
                  </div>

                  {/* Right: Add / Count Controls */}
                  <div className="shrink-0 flex items-center justify-center pl-1">
                    {qty === 0 ? (
                      <button
                        onClick={(e) => handleAdd(e, data)}
                        className="h-7 flex items-center justify-center bg-zinc-50 border border-zinc-200/80 text-[8.5px] font-black uppercase tracking-widest px-3.5 rounded-xl text-zinc-800 hover:border-red-500/30 hover:bg-red-50/50 active:scale-95 transition-all shadow-[0_2px_6px_rgba(0,0,0,0.02)] shrink-0 self-center"
                      >
                        + ADD
                      </button>
                    ) : (
                      <div className="h-7 flex items-center gap-1.5 bg-red-50/70 border border-red-100/90 rounded-xl p-0.5 text-red-600 shadow-[0_2px_8px_rgba(239,68,68,0.03)] animate-in zoom-in-95 duration-200 self-center shrink-0">
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty - 1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-red-100/40 text-red-600 border border-red-200/40 flex items-center justify-center text-xs font-black transition-all shadow-[0_1px_3px_rgba(0,0,0,0.02)] active:scale-90"
                        >
                          -
                        </button>
                        <span className="text-[10px] font-black text-center w-5 leading-none text-red-700">{qty}</span>
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty + 1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-red-100/40 text-red-600 border border-red-200/40 flex items-center justify-center text-xs font-black transition-all shadow-[0_1px_3px_rgba(0,0,0,0.02)] active:scale-90"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            }
            if (item.type === 'load-more') {
              return <LoadMoreSentinel onLoadMore={() => setVisibleCount(prev => prev + 25)} />;
            }
            if (item.type === 'spacer') {
              return <div className="h-40" />;
            }

            return null;
          }}
        />
      </div>

      {/* Bottom Sticky Elements */}
      <div className="absolute bottom-0 left-0 right-0 z-50 pointer-events-none">

        {/* Cart View Button (Appears above categories if items exist) */}
        {cartCount > 0 && (
          <div className="px-6 pb-3 pointer-events-auto animate-in slide-in-from-bottom-5 fade-in duration-300">
            <button
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(40);
                router.push(`/Order/in/m/${tableId}/c/${tableId}${reserveParam ? `?reserve=${reserveParam}` : ''}`);
              }}
              className="w-full bg-white/90 backdrop-blur-xl border border-zinc-200/80 text-zinc-900 rounded-2xl p-3.5 px-5 flex items-center justify-between shadow-[0_12px_36px_rgba(9,9,11,0.06)] active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="bg-zinc-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black animate-pulse">
                  {cartCount}
                </div>
                <div className="text-xs font-extrabold tracking-wider flex items-center gap-1.5 text-zinc-900">
                  <span>₹{cartTotal.toFixed(0)}</span>
                  {userCredits > 0 && (
                    <span className="text-emerald-600 font-extrabold text-xs">
                      - ₹{userCredits}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-[10px] uppercase tracking-[0.15em] font-extrabold flex items-center gap-1.5 text-zinc-500 hover:text-zinc-800 transition-colors">
                View Cart
                <span className="text-red-500 text-sm leading-none">→</span>
              </div>
            </button>
          </div>
        )}

        {/* Categories Bar */}
        <div className="relative border-t border-zinc-100 bg-white/95 backdrop-blur-2xl pointer-events-auto">
          {/* Right-edge fade indicator for horizontal scrolling overflow */}
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-linear-to-l from-white to-transparent pointer-events-none z-10" />

          <div className="overflow-x-auto hide-scrollbar flex items-center gap-2 px-4 py-2.5">
            {allCategories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => scrollToCategory(cat)}
                  className={`
                    whitespace-nowrap px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-extrabold transition-all duration-200 snap-chars
                    ${isActive
                      ? 'bg-zinc-900 text-white border border-zinc-900 shadow-[0_4px_12px_rgba(9,9,11,0.1)] scale-102'
                      : 'bg-zinc-50 text-zinc-550 border border-zinc-200/60 hover:text-zinc-800 hover:bg-zinc-100'
                    }
                  `}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          
          {/* Modern native safe area padding for iOS devices */}
          <div className="pb-[env(safe-area-inset-bottom)]" />
        </div>
      </div>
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

      {/* Table Reservation Intercept Modal */}
      <AnimatePresence>
        {showInterceptModal && activeReservation && (
          <div className="fixed inset-0 z-100 flex items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative z-10 w-full max-w-sm bg-white border border-zinc-100/80 rounded-4xl p-6 md:p-8 shadow-[0_20px_50px_rgba(9,9,11,0.06)] text-center font-sans overflow-hidden"
            >
              <motion.div 
                animate={{ rotate: [0, -2, 2, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="w-[100px] mx-auto mb-5 flex items-center justify-center relative z-10 p-3.5 rounded-2xl "
              >
                <img 
                  src="/imgs/reserved.png" 
                  alt="Table Reserved" 
                  className="w-full h-full object-contain"
                />
              </motion.div>

              <AnimatePresence mode="wait">
                {verificationStep === 1 ? (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-lg font-black tracking-tight text-zinc-800 uppercase mb-2 font-sans">
                      Table Reserved
                    </h3>
                    <p className="text-[11px] text-zinc-550 leading-relaxed mb-5 font-semibold">
                      This table is booked today for <span className="text-zinc-800 font-black">{activeReservation.name}</span> at <span className="text-red-600 font-black">{activeReservation.timeSlot}</span>.
                    </p>
                    <p className="text-xs font-bold text-zinc-600 mb-4 tracking-wider">
                      Are you <span className="text-zinc-800 font-black">{activeReservation.name}</span>?
                    </p>
                    <div className="flex flex-col gap-2.5">
                      <button
                        onClick={() => {
                          if (navigator.vibrate) navigator.vibrate(20);
                          setVerificationStep(2);
                        }}
                        className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center shadow-md hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      >
                        Yes, That's Me
                      </button>
                      <button
                        onClick={() => {
                          if (navigator.vibrate) navigator.vibrate(15);
                          router.push(`/Order/in/available-tables?from=${tableId}`);
                        }}
                        className="w-full h-11 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200/80 text-zinc-650 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center active:scale-[0.99] cursor-pointer"
                      >
                        Show Available Tables
                      </button>
                    </div>
                  </motion.div>
                ) : verificationStep === 2 ? (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-lg font-black tracking-tight text-zinc-800 uppercase mb-2">
                      Enter Mobile Number
                    </h3>
                    <p className="text-[11px] text-zinc-550 leading-relaxed mb-5 font-semibold">
                      Please enter your 10-digit mobile number that you used for this reservation.
                    </p>
                    <div className="flex flex-col gap-3 text-left">
                      <div className="relative">
                        <input
                          type="tel"
                          maxLength={10}
                          value={verifyPhone}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '');
                            setVerifyPhone(digits.slice(0, 10));
                          }}
                          placeholder="Enter mobile number"
                          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 px-4 text-zinc-800 placeholder:text-zinc-400 text-xs focus:outline-none focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-500/5 transition-all text-center font-bold tracking-widest font-sans"
                        />
                      </div>
                      {verifyError && (
                        <p className="text-red-600 text-[9px] font-black text-center animate-fade-in uppercase tracking-wider animate-pulse">
                          {verifyError}
                        </p>
                      )}
                      <div className="flex flex-col gap-2 mt-2">
                        <button
                          onClick={handleVerifyReservation}
                          className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center shadow-md hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                        >
                          Verify & Connect
                        </button>
                        <button
                          onClick={() => {
                            if (navigator.vibrate) navigator.vibrate(15);
                            setVerificationStep(1);
                          }}
                          className="w-full h-11 bg-transparent hover:bg-zinc-50 border border-zinc-200 text-zinc-550 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center cursor-pointer"
                        >
                          ← Back
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 25 }}
                  >
                    <h3 className="text-lg font-black tracking-tight text-emerald-600 uppercase mb-2">
                      Reservation Linked! 🎉
                    </h3>
                    <p className="text-[11px] text-zinc-550 leading-relaxed mb-4 font-semibold">
                      Welcome, <span className="text-zinc-800 font-black">{activeReservation.name}</span>! Your table reservation is verified and active.
                    </p>
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 mb-5 shadow-sm text-center">
                      <p className="text-[9px] text-emerald-700 font-black uppercase tracking-wider">
                        Dining Credit Applied
                      </p>
                      <p className="text-xl font-black text-emerald-600 mt-0.5">
                        ₹{(activeReservation.guestsCount || 2) * 200}
                      </p>
                      <p className="text-[9.5px] text-zinc-550 mt-1 leading-normal font-semibold">
                        This amount will be automatically deducted from your cart total.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      <button
                        onClick={() => {
                          setShowInterceptModal(false);
                          if (navigator.vibrate) navigator.vibrate(15);
                        }}
                        className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center shadow-md hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      >
                        Okay
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global styles for hiding scrollbar */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
