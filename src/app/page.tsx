"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Story from "@/components/Story";
import Process from "@/components/Process";
import Products from "@/components/Products";
import Decision from "@/components/Decision";
import Overview from "@/components/Overview";
import Quality from "@/components/Quality";
import Reviews from "@/components/Reviews";
import Order from "@/components/Order";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { products } from "@/data/products";
import type { Product } from "@/types/product";

export default function Home() {
  const [qty, setQty] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const count = products.reduce((s, p) => s + (qty[p.id] || 0), 0);
  const add = (p: Product) => setQty((q) => ({ ...q, [p.id]: (q[p.id] || 0) + 1 }));
  const set = (id: number, n: number) => setQty((q) => ({ ...q, [id]: Math.max(0, n) }));
  return (
    <>
      <Header count={count} onCart={() => setCartOpen(true)} />
      <main>
        <Hero />
        <Story />
        <Process />
        <Products add={add} />
        <Decision />
        <Overview />
        <Quality />
        <Reviews />
        <Order initial={qty} />
      </main>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} qty={qty} setQty={set} />
      <a
        className="fixed bottom-[14px] left-1/2 z-40 hidden -translate-x-1/2 rounded-[30px] bg-green px-7 py-3 text-sm text-white shadow-[0_5px_25px_#173d2480] max-md:block"
        href="#order"
      >
        অর্ডার করুন ↗
      </a>
    </>
  );
}
