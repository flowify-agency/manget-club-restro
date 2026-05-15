'use client';
import { CartProvider } from '@/lib/cart';

export default function OrderLayout({ children }) {
  return (
    <CartProvider>
      {children}
    </CartProvider>
  );
}
