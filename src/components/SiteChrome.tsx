"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";
import CartDrawer from "./CartDrawer";
import { useCart } from "./CartProvider";

export default function SiteChrome() {
  const { qty, count, catalog, set, reset, cartOpen, openCart, closeCart } =
    useCart();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <Header count={count} onCart={openCart} />
      <CartDrawer
        open={cartOpen}
        onClose={closeCart}
        qty={qty}
        setQty={set}
        products={catalog}
        onPlaced={reset}
      />
    </>
  );
}
