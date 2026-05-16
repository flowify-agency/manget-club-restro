"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { motion } from "motion/react";
import Magnet from "@/app/components/Magnet";
import AnimatedList from "@/app/components/AnimatedList";
import { Search, X } from "lucide-react";

export default function MobileMenuPage() {
  const { tableId } = useParams();
  const router = useRouter();
  const cartContext = useCart();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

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

  const cart = cartContext.getCart(tableId) || [];
  const cartCount = cartContext.getCartCount(tableId) || 0;
  const cartTotal = cartContext.getCartTotal(tableId) || 0;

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
    // When category changes, the flatItems array gets rebuilt. 
    // The AnimatedList will animate them in automatically!
    if (listRef.current) {
      listRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-white flex flex-col items-center justify-center text-black">
        <div className="w-6 h-6 border-t border-black rounded-full animate-spin mb-4"></div>
        <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-400 font-light">Loading</div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto selection:bg-zinc-100 flex flex-col overflow-hidden relative">

      {/* Navbar */}
      <header className="shrink-0 z-40 bg-white/90 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-zinc-100">
        <div className="flex flex-col">
          <Magnet padding={50} magnetStrength={2}>
            <Link href="/">
              <motion.h1
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="londrina-shadow-regular tracking-tighter uppercase leading-none inline-block cursor-pointer"
              >
                <span className="block text-4xl text-gold-gradient" >
                  MANGET
                </span>
              </motion.h1>
            </Link>
          </Magnet>
        </div>
        <Magnet padding={50} magnetStrength={2}>
            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="londrina-shadow-regular tracking-tighter uppercase leading-none inline-block"
            >
              <span className="block text-4xl text-gold-gradient" >
                Menu
              </span>
            </motion.h1>
          </Magnet>
      </header>

      {/* Search Bar */}
      <div className="px-6 py-3 bg-white/50 backdrop-blur-md border-b border-zinc-100 shrink-0">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={14} className="text-zinc-300 group-focus-within:text-black transition-colors" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search our menu..."
            className="block w-full pl-10 pr-10 py-3.5 bg-zinc-50 border border-zinc-100 rounded-2xl text-[11px] font-bold uppercase tracking-widest placeholder:text-zinc-300 placeholder:font-medium focus:outline-none focus:bg-white focus:border-zinc-200 transition-all"
          />
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 pr-4 flex items-center"
            >
              <X size={14} className="text-zinc-400 hover:text-black transition-colors" />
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
                  <h2 className="text-[19px] tracking-[0.25em] uppercase text-black font-extrabold flex items-center gap-4">
                    {item.title}
                    <div className="h-px bg-zinc-100 flex-1"></div>
                  </h2>
                </div>
              );
            }

            if (item.type === 'item') {
              const data = item.data;
              const qty = getItemQuantity(data._id);

              return (
                <div    onClick={(e) => handleAdd(e, data)} className="px-6 py-3 flex justify-between items-start gap-6">
                  {/* Text info */}
                  <div className="flex-1">
                    <h3 className="text-sm font-medium tracking-wide text-zinc-900 mb-1.5 leading-snug">
                      {data.name}
                    </h3>
                    <p className="text-[11px] leading-relaxed text-zinc-400 font-light">
                      {data.description}
                    </p>
                  </div>

                  {/* Price & Add */}
                  <div className="flex flex-col items-end shrink-0 pt-0.5">
                    <span className="text-xs tracking-widest text-zinc-900 font-medium mb-3">
                      ₹{data.price}
                    </span>

                    {qty === 0 ? (
                      <button
                        onClick={(e) => handleAdd(e, data)}
                        className="text-[10px] uppercase tracking-[0.2em] font-semibold text-zinc-500 hover:text-black px-3 py-1.5 border border-zinc-200 rounded-full active:bg-zinc-50 transition-colors"
                      >
                        Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 bg-zinc-50 rounded-full px-2 py-1 border border-zinc-200">
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty - 1)}
                          className="w-5 h-5 flex items-center justify-center text-zinc-500 active:text-black"
                        >
                          <span className="block w-2.5 h-[1px] bg-current"></span>
                        </button>
                        <span className="text-[11px] font-medium w-3 text-center text-black">{qty}</span>
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty + 1)}
                          className="w-5 h-5 flex items-center justify-center text-zinc-500 active:text-black relative"
                        >
                          <span className="block w-2.5 h-[1px] bg-current absolute"></span>
                          <span className="block h-2.5 w-[1px] bg-current absolute"></span>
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
          <div className="px-4 pb-4 pointer-events-auto animate-in slide-in-from-bottom-5 fade-in duration-300">
            <button
              onClick={() => router.push(`/Order/in/m/${tableId}/c/${tableId}`)}
              className="w-full bg-black text-white rounded-full p-4 flex items-center justify-between shadow-xl active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="bg-white/20 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
                  {cartCount}
                </div>
                <div className="text-xs font-medium tracking-wider">
                  ₹{cartTotal.toFixed(0)}
                </div>
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center gap-2">
                View Cart
                <span className="text-lg leading-none">→</span>
              </div>
            </button>
          </div>
        )}

        {/* Categories Bar */}
   <div className="relative border-t border-zinc-100 bg-white/95 backdrop-blur-xl pointer-events-auto">
  {/* Right-edge fade indicator for horizontal scrolling overflow */}
  <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white to-transparent pointer-events-none z-10" />

  <div className="overflow-x-auto hide-scrollbar flex items-center gap-2.5 px-6 py-4">
    {allCategories.map((cat) => {
      const isActive = activeCategory === cat;
      return (
        <button
          key={cat}
          onClick={() => scrollToCategory(cat)}
          className={`
            whitespace-nowrap px-4 py-2 rounded-full text-xs uppercase tracking-wider font-medium transition-all duration-200 snap-chars
            ${isActive
              ? 'bg-black text-white shadow-sm scale-105'
              : 'bg-zinc-50 text-zinc-500 border border-zinc-100 hover:text-black hover:bg-zinc-100 active:scale-95'}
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