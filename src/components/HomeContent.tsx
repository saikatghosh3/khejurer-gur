"use client";

import { useEffect } from "react";
import Hero from "@/components/Hero";
import Story from "@/components/Story";
import Process from "@/components/Process";
import Products from "@/components/Products";
import Decision from "@/components/Decision";
import Overview from "@/components/Overview";
import Quality from "@/components/Quality";
import Reviews from "@/components/Reviews";
import Order from "@/components/Order";
import NewsTicker from "@/components/NewsTicker";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types/product";
import type { StoreReview } from "@/types/review";

export default function HomeContent({
  products,
  reviews,
}: {
  products: Product[];
  reviews: StoreReview[];
}) {
  const { qty, add, setCatalog, reset } = useCart();

  useEffect(() => {
    setCatalog(products);
  }, [products, setCatalog]);

  return (
    <>
      <main>
        <Hero />
        <Story />
        <Process />
        <Products add={add} products={products} />
        <Decision />
        <Overview />
        <Quality />
        <Reviews initial={reviews} />
        <Order initial={qty} products={products} onPlaced={reset} />
      </main>
      <NewsTicker flip />
      <Footer />
      <ScrollToTop />
      <a
        className="fixed bottom-[14px] left-1/2 z-40 hidden -translate-x-1/2 rounded-[30px] bg-green px-7 py-3 text-sm text-white shadow-[0_5px_25px_#173d2480] max-md:block"
        href="#order"
      >
        অর্ডার করুন ↗
      </a>
    </>
  );
}
