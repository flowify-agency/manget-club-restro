"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { motion, AnimatePresence } from "motion/react";
import Magnet from "@/app/components/Magnet";
import AnimatedList from "@/app/components/AnimatedList";
import { Search, X, Menu, ShoppingBag, History, BookOpen, Home } from "lucide-react";
import "../../dine-in.css";

export default function MobileMenuPage() {
  const { tableId } = useParams();
  const router = useRouter();
  const cartContext = useCart();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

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

    Object.entries(categoriesMap).forEach(([category, items]) => {
      // 1. Filter items by category first if needed
      if (activeCategory !== "All" && activeCategory !== category) return;

      // 2. Filter items by search term and availability
      const filteredItems = items.filter(item => 
        item.isAvailable !== false && (
          item.name.toLowerCase().includes(lowerSearch) || 
          (item.description && item.description.toLowerCase().includes(lowerSearch))
        )
      );

      if (filteredItems.length === 0) return;

      flattened.push({
        type: 'category',
        title: category,
        id: `cat-${category}`
      });

      filteredItems.forEach(item => {
        flattened.push({
          type: 'item',
          data: item,
          id: item._id
        });
      });
    });
    
    // Add spacer to scroll past sticky bottom bars
    flattened.push({
      type: 'spacer',
      id: 'bottom-spacer'
    });

    return flattened;
  }, [categoriesMap, activeCategory, searchTerm]);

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
      <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto selection:bg-red-50 flex flex-col overflow-hidden relative">
        <div className="menu-loader" style={{margin:"auto"}}></div> 
      </div>
    );
  }

  return (
    <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto selection:bg-red-50 flex flex-col overflow-hidden relative">
      <div className="dine-menu-grid" />
      <div className="scanner-glow-bg" />

      {/* Navbar */}
      <header className="shrink-0 z-40 bg-white/90 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-zinc-100">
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

      {/* Search Bar */}
      <div className="px-6 py-3.5 bg-white/60 backdrop-blur-md border-b border-zinc-100 shrink-0">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={14} className="text-red-500/80 group-focus-within:text-red-600 transition-colors" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search our menu..."
            className="block w-full pl-10 pr-10 py-3.5 bg-white border-2 border-red-500/25 rounded-2xl text-[11px] font-bold uppercase tracking-widest text-zinc-900 placeholder:text-zinc-400 placeholder:font-medium focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 shadow-[0_0_12px_rgba(239,68,68,0.06)] focus:shadow-[0_0_16px_rgba(239,68,68,0.18)] transition-all"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 pr-4 flex items-center"
            >
              <X size={14} className="text-zinc-400 hover:text-red-500 transition-colors" />
            </button>
          )}
        </div>
      </div>

      {/* Menu Content (AnimatedList container) */}
      <div className="flex-1 relative overflow-hidden bg-white">
        <AnimatedList
          items={flatItems}
          listRef={listRef}
          displayScrollbar={false}
          className="h-full w-full absolute inset-0"
          itemClassName="bg-transparent mb-0 p-0 hover:bg-transparent" // override default item styles
          renderItem={(item) => {
            if (item.type === 'category') {
              return (
                <div className="px-6 pt-6 pb-2">
                  <h2 className="text-[13px] tracking-[0.2em] uppercase text-zinc-900 font-extrabold flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                    {item.title}
                    <div className="h-px bg-gradient-to-r from-red-500/25 to-transparent flex-1"></div>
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
                  className={`mx-4 my-1.5 p-2 rounded-xl bg-white border transition-all duration-300 flex items-center gap-3 active:scale-[0.98] cursor-pointer ${
                    qty > 0 
                      ? 'border-red-500/30 shadow-[0_6px_12px_rgba(239,68,68,0.03)]' 
                      : 'border-zinc-100/60 shadow-[0_2px_6px_rgba(0,0,0,0.01)] hover:border-red-500/10'
                  }`}
                >
                  {/* Left: Food Image or Professional Text Placeholder */}
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-zinc-50 border border-zinc-100/60 shrink-0 relative flex items-center justify-center">
                    {hasImage ? (
                      <img 
                        src={data.image || data.imageUrl} 
                        alt={data.name} 
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-115"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-50 px-1 text-center">
                        <span className="text-[6.5px] font-black tracking-tighter text-zinc-400 uppercase leading-none">
                          No Image
                        </span>
                      </div>
                    )}
                    {/* Floating Price Tag over image */}
                    <div className="absolute bottom-0.5 right-0.5 bg-black/85 backdrop-blur-md px-1.5 py-0.5 rounded text-[7px] font-black tracking-wider text-white">
                      ₹{data.price}
                    </div>
                  </div>

                  {/* Center: Info Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="w-1 h-1 rounded-full bg-red-500 shrink-0" />
                      <h3 className="text-[10px] font-black tracking-tight text-zinc-900 truncate uppercase">
                        {data.name}
                      </h3>
                    </div>
                    <p className="text-[8.5px] leading-snug text-zinc-400 font-semibold line-clamp-1">
                      {data.description || 'Delicately prepared with hand-selected local premium fresh ingredients.'}
                    </p>
                  </div>

                  {/* Right: Add / Count Controls */}
                  <div className="shrink-0 flex items-center justify-center pl-1">
                    {qty === 0 ? (
                      <button
                        onClick={(e) => handleAdd(e, data)}
                        className="w-6 h-6 rounded-full bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-500 hover:text-red-500 hover:border-red-500/30 hover:bg-red-50/50 active:scale-95 transition-all"
                      >
                        <span className="text-[10px] font-black">+</span>
                      </button>
                    ) : (
                      <div className="flex flex-col items-center gap-0.5 bg-red-50/40 rounded-full p-0.5 border border-red-100/50">
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty + 1)}
                          className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center active:scale-90 transition-transform font-black text-[10px]"
                        >
                          +
                        </button>
                        <span className="text-[8.5px] font-black text-red-600 w-3 text-center leading-none">{qty}</span>
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty - 1)}
                          className="w-5 h-5 rounded-full bg-white border border-red-200 text-red-500 flex items-center justify-center active:scale-90 transition-transform font-bold text-[10px]"
                        >
                          -
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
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
              className="w-full bg-zinc-900 hover:bg-zinc-950 text-white rounded-2xl p-3.5 px-5 flex items-center justify-between shadow-lg active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="bg-red-500 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white">
                  {cartCount}
                </div>
                <div className="text-xs font-extrabold tracking-wider flex items-center gap-1.5">
                  <span>₹{cartTotal.toFixed(0)}</span>
                  {userCredits > 0 && (
                    <span className="text-[#39FF14] font-black text-xs">
                      - ₹{userCredits}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-[10px] uppercase tracking-[0.15em] font-extrabold flex items-center gap-1.5 text-zinc-300">
                View Cart
                <span className="text-sm leading-none">→</span>
              </div>
            </button>
          </div>
        )}

        {/* Categories Bar */}
   <div className="relative border-t border-zinc-100 bg-white/95 backdrop-blur-xl pointer-events-auto">
  {/* Right-edge fade indicator for horizontal scrolling overflow */}
  <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white to-transparent pointer-events-none z-10" />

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
              ? 'bg-zinc-900 text-white shadow-sm scale-102'
              : 'bg-zinc-50 text-zinc-500 border border-zinc-100 hover:text-zinc-900 hover:bg-zinc-100 active:scale-95'}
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
                    <p className="text-xs font-black text-zinc-900 uppercase">Table {tableId}</p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-[9px] font-black uppercase tracking-wider animate-pulse">
                  Live Sync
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
                  className="w-full p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-100/60 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center group-hover:bg-red-500 transition-colors">
                      <BookOpen size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:text-red-500 transition-colors">
                        Checkout Cart ({cartCount})
                      </p>
                      <p className="text-[9px] font-medium text-zinc-400 mt-0.5">
                        Review selected items, add notes, and place order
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

                {/* Option 4: Test Table Reservation (Developer Tool) */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    handleTestReservationIntercept();
                  }}
                  className="w-full p-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                      <span className="font-extrabold text-[9px] uppercase tracking-wider">TEST</span>
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-amber-700">
                        Test Reservation Intercept
                      </p>
                      <p className="text-[9px] font-medium text-amber-600/80 mt-0.5">
                        Simulate this table being reserved today to test the intercept screen
                      </p>
                    </div>
                  </div>
                  <span className="text-amber-500 group-hover:translate-x-1 transition-all font-black text-sm">→</span>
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
              className="relative z-10 w-full max-w-sm bg-white border border-zinc-200 rounded-[2rem] p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.12)] text-center font-sans overflow-hidden"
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
                    <h3 className="text-lg font-black tracking-tight text-zinc-900 uppercase mb-2 font-sans">
                      Table Reserved
                    </h3>
                    <p className="text-[11px] text-zinc-500 leading-relaxed mb-5 font-semibold">
                      This table is booked today for <span className="text-zinc-950 font-black">{activeReservation.name}</span> at <span className="text-red-500 font-black">{activeReservation.timeSlot}</span>.
                    </p>
                    <p className="text-xs font-bold text-zinc-800 mb-4  tracking-wider">
                      Are you <span className="text-zinc-950 font-black">{activeReservation.name}</span>?
                    </p>
                    <div className="flex flex-col gap-2.5">
                      <button
                        onClick={() => {
                          if (navigator.vibrate) navigator.vibrate(20);
                          setVerificationStep(2);
                        }}
                        className="w-full h-11 bg-red-500 hover:bg-red-600 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center shadow-sm hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      >
                        Yes, That's Me
                      </button>
                      <button
                        onClick={() => {
                          if (navigator.vibrate) navigator.vibrate(15);
                          router.push(`/Order/in/available-tables?from=${tableId}`);
                        }}
                        className="w-full h-11 bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-500 hover:text-zinc-800 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center active:scale-[0.99] cursor-pointer"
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
                    <h3 className="text-lg font-black tracking-tight text-zinc-900 uppercase mb-2">
                    Enter Mobile Number
                    </h3>
                    <p className="text-[11px] text-zinc-500 leading-relaxed mb-5 font-semibold">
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
                          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 px-4 text-zinc-900 placeholder:text-zinc-300 text-xs focus:outline-none focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-500/5 transition-all text-center font-bold tracking-widest font-sans"
                        />
                   
                      </div>
                      {verifyError && (
                        <p className="text-red-500 text-[9px] font-black text-center animate-fade-in uppercase tracking-wider">
                          {verifyError}
                        </p>
                      )}
                      <div className="flex flex-col gap-2 mt-2">
                        <button
                          onClick={handleVerifyReservation}
                          className="w-full h-11 bg-red-500 hover:bg-red-600 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center shadow-sm hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                        >
                          Verify & Connect
                        </button>
                        <button
                          onClick={() => {
                            if (navigator.vibrate) navigator.vibrate(15);
                            setVerificationStep(1);
                          }}
                          className="w-full h-11 bg-transparent hover:bg-zinc-50 text-zinc-400 hover:text-zinc-600 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center cursor-pointer"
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
                    <p className="text-[11px] text-zinc-500 leading-relaxed mb-4 font-semibold">
                      Welcome, <span className="text-zinc-900 font-black">{activeReservation.name}</span>! Your table reservation is verified and active.
                    </p>
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 mb-5 shadow-sm text-center">
                      <p className="text-[9px] text-emerald-600 font-black uppercase tracking-wider">
                        Dining Credit Applied
                      </p>
                      <p className="text-xl font-black text-emerald-700 mt-0.5">
                        ₹{(activeReservation.guestsCount || 2) * 200}
                      </p>
                      <p className="text-[9.5px] text-zinc-400 mt-1 leading-normal font-semibold">
                        This amount will be automatically deducted from your cart total.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      <button
                        onClick={() => {
                          setShowInterceptModal(false);
                          if (navigator.vibrate) navigator.vibrate(15);
                        }}
                        className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center shadow-sm hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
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