"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { heroImage } from "@/data/products";
import Logo from "./Logo";

const VARIANTS = ["ঝোলা গুড় (দানাদার) 1KG", "পাটালি গুড় 1KG"];

/* ---- Rotating mandala (SVG) ---- */
function Mandala({ className = "" }) {
  const outer = Array.from({ length: 18 }, (_, i) => i * 20);
  const inner = Array.from({ length: 12 }, (_, i) => i * 30 + 15);
  return (
    <svg
      viewBox="0 0 600 600"
      className={className}
      fill="none"
      stroke="#e3cdc2"
      strokeWidth="2.2"
      aria-hidden="true"
    >
      {/* outer solid ring */}
      <circle cx="300" cy="300" r="296" strokeWidth="2.5" />
      {/* dotted ring */}
      <circle
        cx="300"
        cy="300"
        r="284"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="0.1 9"
      />
      {/* big petals */}
      {outer.map((deg) => (
        <ellipse
          key={`o${deg}`}
          cx="300"
          cy="148"
          rx="42"
          ry="100"
          transform={`rotate(${deg} 300 300)`}
        />
      ))}
      {/* inner petals */}
      {inner.map((deg) => (
        <ellipse
          key={`i${deg}`}
          cx="300"
          cy="205"
          rx="30"
          ry="68"
          transform={`rotate(${deg} 300 300)`}
        />
      ))}
      <circle cx="300" cy="300" r="120" />
    </svg>
  );
}

export default function Hero() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % VARIANTS.length), 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#f9f3e7] py-10 md:py-[70px]">
      <div className="mx-auto flex w-[min(1200px,calc(100%-36px))] flex-col items-center gap-6 md:grid md:min-h-[520px] md:grid-cols-[1fr_1.05fr] md:gap-10">
        {/* ---------- RIGHT / TOP (visual) ---------- */}
        <div className="relative order-1 grid aspect-square w-full max-w-[340px] place-items-center md:order-2 md:max-w-[540px] md:justify-self-end">
          {/* rotating round design */}
          <motion.div
            className="absolute inset-0"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, ease: "linear", repeat: Infinity }}
          >
            <Mandala className="h-full w-full" />
          </motion.div>

          {/* product image (static) */}
          <motion.div
            className="relative z-[2] h-full w-full drop-shadow-[0_22px_24px_rgba(71,48,16,0.18)]"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <Image
              src={heroImage}
              alt="খেজুরের গুড়ের কম্বো"
              fill
              priority
              sizes="(max-width: 768px) 90vw, 540px"
              className="object-contain"
            />
          </motion.div>
        </div>

        {/* ---------- LEFT / BOTTOM (text) ---------- */}
        <motion.div
          className="order-2 w-full md:order-1"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <Logo />

          <h1 className="mt-5 font-bold leading-[1.05] tracking-[-1px]">
            <span className="block text-[clamp(50px,6.4vw,84px)] text-[#8f2f1c]">
              খেজুরের
            </span>
            <span className="block text-[clamp(64px,8.6vw,112px)] text-[#b2432b]">
              গুড়!
            </span>
          </h1>

          {/* variant pill + line */}
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-[#2b1a14] md:text-[17px]">
            <span className="relative inline-grid h-[34px] min-w-[225px] place-items-center overflow-hidden rounded-lg bg-[#f1e4d8] px-3 font-semibold text-[#8f2f1c]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={idx}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="whitespace-nowrap"
                >
                  {VARIANTS[idx]}
                </motion.span>
              </AnimatePresence>
            </span>
            <span>— উপকরণ ১টি, শুধুই খেজুরের রস</span>
          </div>

          {/* CTA */}
          <a
            href="#order"
            className="group relative mt-7 inline-flex h-[56px] items-center justify-center rounded-full bg-[#a93d27] px-10 text-[17px] font-semibold text-white shadow-[0_10px_22px_rgba(169,61,39,0.28)] transition hover:-translate-y-0.5 hover:bg-[#962f1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a93d27]"
          >
            <span className="pointer-events-none absolute inset-[4px] rounded-full border border-dotted border-white/60" />
            অর্ডার করুন
          </a>

          <p className="mt-4 text-[13px] text-[#3a2a22]">
            ক্যাশ অন ডেলিভারি · হাতে পেয়ে টাকা দিন
          </p>
        </motion.div>
      </div>
    </section>
  );
}