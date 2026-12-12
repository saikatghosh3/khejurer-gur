"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { products } from "@/data/products";
import type { Product } from "@/types/product";

type Qty = Record<number, number>;

type CartContextValue = {
  qty: Qty;
  count: number;
  add: (p: Product) => void;
  set: (id: number, n: number) => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [qty, setQty] = useState<Qty>({});
  const [cartOpen, setCartOpen] = useState(false);

  const value = useMemo<CartContextValue>(
    () => ({
      qty,
      count: products.reduce((s, p) => s + (qty[p.id] || 0), 0),
      add: (p) => setQty((q) => ({ ...q, [p.id]: (q[p.id] || 0) + 1 })),
      set: (id, n) => setQty((q) => ({ ...q, [id]: Math.max(0, n) })),
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
    }),
    [qty, cartOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
