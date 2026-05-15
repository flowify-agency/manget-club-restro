"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import AnimatedList from "@/app/components/AnimatedList";

export default function MobileMenuPage() {
  const { tableId } = useParams();
  const router = useRouter();
  const cartContext = useCart();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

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
    Object.entries(categoriesMap).forEach(([category, items]) => {
      if (activeCategory !== "All" && activeCategory !== category) return;

      flattened.push({
        type: 'category',
        title: category,
        id: `cat-${category}`
      });

      items.forEach(item => {
        flattened.push({
          type: 'item',
          data: item,
          id: item._id
        });
      });
    });
    return flattened;
  }, [categoriesMap, activeCategory]);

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
      <div className="min-h-[100dvh] bg-[#000000] flex flex-col items-center justify-center text-white">
        <div className="w-6 h-6 border-t border-red-600 rounded-full animate-spin mb-4"></div>
        <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-500 font-light">Loading</div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] bg-[#000000] text-zinc-200 font-sans max-w-md mx-auto selection:bg-red-900/30 flex flex-col overflow-hidden relative">

      {/* Navbar */}
      <header className="shrink-0 z-40 bg-[#000000]/90 backdrop-blur-md px-6 py-5 flex items-center justify-between border-b border-white/5">
        <div className="flex flex-col">
          <span className="text-lg font-medium tracking-[0.15em] text-white">MAGNET</span>
        </div>
        <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-500 border border-zinc-800 px-3 py-1 rounded-full">
          Table {tableId}
        </div>
      </header>

      {/* Menu Content (AnimatedList container) */}
      <div className="flex-1 relative overflow-hidden bg-[#000000]">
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
                  <h2 className="text-[19px] tracking-[0.25em] uppercase text-red-600 font-extrabold flex items-center gap-4">
                  --  {item.title}
                    <div className="h-px bg-white/5 flex-1"></div>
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
                    <h3 className="text-sm font-medium tracking-wide text-zinc-100 mb-1.5 leading-snug">
                      {data.name}
                    </h3>
                    <p className="text-[11px] leading-relaxed text-zinc-500 font-light">
                      {data.description}
                    </p>
                  </div>

                  {/* Price & Add */}
                  <div className="flex flex-col items-end shrink-0 pt-0.5">
                    <span className="text-xs tracking-widest text-zinc-300 font-medium mb-3">
                      ₹{data.price}
                    </span>

                    {qty === 0 ? (
                      <button
                        onClick={(e) => handleAdd(e, data)}
                        className="text-[10px] uppercase tracking-[0.2em] font-semibold text-zinc-400 hover:text-white px-3 py-1.5 border border-zinc-800 rounded-full active:bg-zinc-900 transition-colors"
                      >
                        Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 bg-zinc-900/50 rounded-full px-2 py-1 border border-red-900/30">
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty - 1)}
                          className="w-5 h-5 flex items-center justify-center text-zinc-400 active:text-white"
                        >
                          <span className="block w-2.5 h-[1px] bg-current"></span>
                        </button>
                        <span className="text-[11px] font-medium w-3 text-center text-white">{qty}</span>
                        <button
                          onClick={(e) => handleUpdate(e, data._id, qty + 1)}
                          className="w-5 h-5 flex items-center justify-center text-zinc-400 active:text-white relative"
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
            return null;
          }}
        />

        {/* Padding equivalent for scrolling past the bottom bar */}
        <div className="h-40 pointer-events-none"></div>
      </div>

      {/* Bottom Sticky Elements */}
      <div className="absolute bottom-0 left-0 right-0 z-50 pointer-events-none">

        {/* Cart View Button (Appears above categories if items exist) */}
        {cartCount > 0 && (
          <div className="px-4 pb-4 pointer-events-auto animate-in slide-in-from-bottom-5 fade-in duration-300">
            <button
              onClick={() => router.push(`/Order/in/m/${tableId}/c/${tableId}`)}
              className="w-full bg-red-700 text-white rounded-full p-4 flex items-center justify-between shadow-[0_4px_20px_rgba(185,28,28,0.2)] active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="bg-black/20 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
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
        <div className="bg-[#050505]/95 backdrop-blur-xl border-t border-white/5 pointer-events-auto">
          <div className="overflow-x-auto hide-scrollbar flex items-center gap-2 px-6 py-4">
            {allCategories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => scrollToCategory(cat)}
                  className={`
                    whitespace-nowrap px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.15em] transition-all
                    ${isActive
                      ? 'bg-zinc-100 text-black font-semibold'
                      : 'bg-zinc-900 text-zinc-400 border border-white/5 active:bg-zinc-800'}
                  `}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          {/* Safe area padding for iPhones */}
          <div className="h-safe-area-bottom"></div>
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