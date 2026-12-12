"use client";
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

export default function Home() {
  const { qty, add } = useCart();
  return (
    <>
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
