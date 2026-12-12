"use client";

import Header from "./Header";
import CartDrawer from "./CartDrawer";
import { useCart } from "./CartProvider";

export default function SiteChrome() {
  const { qty, count, set, cartOpen, openCart, closeCart } = useCart();
  return (
    <>
      <Header count={count} onCart={openCart} />
      <CartDrawer open={cartOpen} onClose={closeCart} qty={qty} setQty={set} />
    </>
  );
}
