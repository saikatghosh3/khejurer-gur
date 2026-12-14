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
  const { add, setCatalog } = useCart();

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
        <Order products={products} />
      </main>
      <NewsTicker flip />
      <Footer />
      <ScrollToTop />
      <a
        className="fixed bottom-[14px] left-1/2 z-40 hidden -translate-x-1/2 transform-gpu rounded-[30px] bg-green px-7 py-3 text-sm font-semibold text-white shadow-[0_5px_25px_#173d2480] transition-[opacity,transform] duration-200 active:scale-[0.98] max-md:inline-flex max-md:items-center max-md:gap-2"
        href="#order"
        style={{ WebkitTapHighlightColor: "transparent", paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        অর্ডার করুন ↗
      </a>
    </>
  );
}
