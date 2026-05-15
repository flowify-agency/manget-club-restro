'use client';

import { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [carts, setCarts] = useState({});
  const [hideCartBar, setHideCartBar] = useState(false);

  const initializeCart = useCallback((tableId) => {
    if (typeof window === 'undefined') return;
    setCarts(prev => {
      if (prev[tableId]) return prev;
      try {
        const stored = localStorage.getItem(`cart_${tableId}`);
        const parsed = stored ? JSON.parse(stored) : [];
        return { ...prev, [tableId]: parsed };
      } catch {
        return { ...prev, [tableId]: [] };
      }
    });
  }, []);

  const persist = (tableId, cart) => {
    try {
      localStorage.setItem(`cart_${tableId}`, JSON.stringify(cart));
    } catch {}
  };

  const getCart = useCallback((tableId) => carts[tableId] || [], [carts]);

  const getCartCount = useCallback((tableId) =>
    (carts[tableId] || []).reduce((sum, i) => sum + i.quantity, 0), [carts]);

  const getCartTotal = useCallback((tableId) =>
    (carts[tableId] || []).reduce((sum, i) => sum + i.price * i.quantity, 0), [carts]);

  const addToCart = useCallback((tableId, item) => {
    setCarts(prev => {
      const cart = prev[tableId] || [];
      const existing = cart.find(i => i.menuItemId === item.menuItemId);
      let updated;
      if (existing) {
        updated = cart.map(i =>
          i.menuItemId === item.menuItemId ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        updated = [...cart, { ...item, quantity: 1 }];
      }
      persist(tableId, updated);
      return { ...prev, [tableId]: updated };
    });
  }, []);

  const updateQuantity = useCallback((tableId, menuItemId, quantity) => {
    setCarts(prev => {
      const cart = prev[tableId] || [];
      let updated;
      if (quantity <= 0) {
        updated = cart.filter(i => i.menuItemId !== menuItemId);
      } else {
        updated = cart.map(i =>
          i.menuItemId === menuItemId ? { ...i, quantity } : i
        );
      }
      persist(tableId, updated);
      return { ...prev, [tableId]: updated };
    });
  }, []);

  const removeFromCart = useCallback((tableId, menuItemId) => {
    setCarts(prev => {
      const updated = (prev[tableId] || []).filter(i => i.menuItemId !== menuItemId);
      persist(tableId, updated);
      return { ...prev, [tableId]: updated };
    });
  }, []);

  const clearCart = useCallback((tableId) => {
    setCarts(prev => {
      persist(tableId, []);
      return { ...prev, [tableId]: [] };
    });
  }, []);

  return (
    <CartContext.Provider value={{
      initializeCart,
      getCart,
      getCartCount,
      getCartTotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      hideCartBar,
      setHideCartBar,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
