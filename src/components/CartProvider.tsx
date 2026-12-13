"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { Product } from "@/types/product";

type Qty = Record<number, number>;

type CartContextValue = {
  qty: Qty;
  count: number;
  catalog: Product[];
  setCatalog: (products: Product[]) => void;
  add: (p: Product) => void;
  set: (id: number, n: number) => void;
  reset: () => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [qty, setQty] = useState<Qty>({});
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const value = useMemo<CartContextValue>(
    () => ({
      qty,
      count: Object.values(qty).reduce((sum, n) => sum + n, 0),
      catalog,
      setCatalog,
      add: (p) => setQty((q) => ({ ...q, [p.id]: (q[p.id] || 0) + 1 })),
      set: (id, n) => setQty((q) => ({ ...q, [id]: Math.max(0, n) })),
      reset: () => setQty({}),
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
    }),
    [qty, catalog, cartOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
