"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import type { Product } from "@/types/product";

const STEP = 27; // duita item er majher angle (degree) — bariye dile aro fanka hoy
const FROM = -2; // active er upore koyta item dekhabe
const TO = 3; // active er niche koyta item dekhabe
const LABEL_R = 42; // label ta ring er bhitore koto dure (%)
const DURATION = 5000; // ek slide koto ms thakbe (progress bar full hote jetuku somoy)

const mod = (a: number, n: number) => ((a % n) + n) % n;
const bn = (n: number) => (n < 10 ? "০" : "") + n.toLocaleString("bn-BD");

/* active dot (3 o'clock) theke pore'r dot porjonto arc path (viewBox 0..100, r=50) */
const endRad = (STEP * Math.PI) / 180;
const ARC = `M 100 50 A 50 50 0 0 1 ${50 + 50 * Math.cos(endRad)} ${50 + 50 * Math.sin(endRad)}`;

export default function Products({
  add,
  products,
}: {
  add: (p: Product) => void;
  products: Product[];
}) {
  const n = products.length;
  const [pos, setPos] = useState(0); // unbounded: dial sob somoy ek dike ghure
  const [paused, setPaused] = useState(false);
  const progRef = useRef<SVGPathElement>(null);
  const pRef = useRef(0); // 0 → 1 progress
  const active = mod(pos, n);
  const p = products[active];

  /* mobile (<701px): dial ke mirror kori jate number gulo bam dike visible thake */
  const [mirror, setMirror] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 701px)");
    const sync = () => setMirror(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const dir = mirror ? -1 : 1;

  /* auto slider: red progress bar fill hole next slide */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (!paused) {
        pRef.current += dt / DURATION;
        if (pRef.current >= 1) {
          pRef.current = 0;
          setPos((v) => v + 1);
        }
      }
      progRef.current?.setAttribute("stroke-dasharray", `${pRef.current} 1`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  const go = (k: number) => {
    pRef.current = 0;
    setPos(k);
  };

  const slots = Array.from({ length: 9 }, (_, i) => pos - 4 + i);

  if (n === 0) {
    return (
      <section id="products" className="bg-[#f9f3e7] py-[76px] max-md:py-[52px]">
        <div className="shell text-center">
          <h2 className="section-title text-[#8f2f1c]">প্রোডাক্ট শীঘ্রই আসছে</h2>
          <p className="section-desc mt-3 text-[#8f2f1c]">
            নতুন প্রোডাক্ট যোগ হলে এখানে দেখা যাবে।
          </p>
        </div>
      </section>
    );
  }

  const unitName =
    p.unit && !p.name.includes(String(p.unit)) ? `${p.name} ${p.unit}` : p.name;

  return (
    <section
      id="products"
      className="overflow-hidden bg-[#f9f3e7] py-[76px] max-md:py-[52px]"
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setTimeout(() => setPaused(false), 2000)}
    >
      <div className="mx-auto w-[min(1560px,calc(100%-36px))]">
        {/* heading */}
        <div className="mx-auto mb-9 text-center md:mb-14">
          <h2 className="section-title text-[#8f2f1c]">কি কি থাকছে এই বছরে?</h2>
          <p className="section-desc mt-3 text-[#8f2f1c]">
            উপকরণ ১টি, শুধুই খেজুরের রস — প্রক্রিয়াভেদে গুড় {n.toLocaleString("bn-BD")}টি।
          </p>
        </div>

        <div className="grid items-center gap-10 max-md:gap-y-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)_minmax(0,.78fr)] lg:gap-16 xl:gap-24">
          {/* mobile (<701px): bam dike dial peek + choto image ek row te; md+ e ager moto */}
          <div className="max-md:order-1 max-md:flex max-md:items-center max-md:justify-center max-md:gap-4 md:contents">
          {/* ---------- DIAL ---------- */}
          <div className="order-3 mx-auto w-full max-w-[340px] max-md:order-1 max-md:mx-0 max-md:w-[min(13.8vw,57px)] max-md:max-w-none max-md:shrink-0 max-md:overflow-hidden lg:order-1 lg:max-w-[460px]">
            <div className="relative aspect-square w-full max-md:w-[min(46vw,190px)] max-md:max-w-none">
              <div className="absolute inset-0 rounded-full border border-[#d9ccb4]" />

              {/* red progress arc: active dot → next dot */}
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible max-md:-scale-x-100"
                fill="none"
                aria-hidden="true"
              >
                <path d={ARC} stroke="#8f2f1c" strokeOpacity=".16" strokeWidth=".7" strokeLinecap="round" />
                <path
                  ref={progRef}
                  d={ARC}
                  pathLength={1}
                  stroke="#8f2f1c"
                  strokeWidth=".7"
                  strokeLinecap="round"
                  strokeDasharray="0 1"
                />
              </svg>

              {slots.map((k) => {
                const d = k - pos;
                const rad = (d * STEP * Math.PI) / 180;
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);
                const visible = d >= FROM && d <= TO;
                const isActive = d === 0;
                const move =
                  "left .8s cubic-bezier(.22,.8,.2,1), top .8s cubic-bezier(.22,.8,.2,1), opacity .5s, font-size .5s, color .5s";
                return (
                  <div key={k}>
                    <span
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                        isActive ? "h-[11px] w-[11px] bg-[#8f2f1c]" : "h-[8px] w-[8px] bg-[#d6c8ac]"
                      }`}
                      style={{
                        left: `${50 + dir * cos * 50}%`,
                        top: `${50 + sin * 50}%`,
                        opacity: visible ? 1 : 0,
                        transition: move,
                      }}
                    />
                    <button
                      type="button"
                      aria-label={products[mod(k, n)].name}
                      onClick={() => go(k)}
                      tabIndex={visible ? 0 : -1}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-2 font-display ${
                        isActive ? "font-bold text-[#8f2f1c]" : "text-[#c4a79b]"
                      }`}
                      style={{
                        left: `${50 + dir * cos * LABEL_R}%`,
                        top: `${50 + sin * LABEL_R}%`,
                        opacity: visible ? 1 : 0,
                        pointerEvents: visible ? "auto" : "none",
                        fontSize: isActive ? "clamp(16px,1.7vw,22px)" : "clamp(11px,1.1vw,14px)",
                        transition: move,
                      }}
                    >
                      {bn(mod(k, n) + 1)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ---------- IMAGE ---------- */}
          <motion.div
            className="relative order-1 mx-auto aspect-square w-full max-w-[420px] touch-pan-y overflow-hidden rounded-3xl border border-[#e7d9be] bg-[linear-gradient(160deg,#fffdf8_0%,#fbf4e6_60%,#f6ecd6_100%)] shadow-[0_24px_50px_rgba(122,74,33,0.12)] ring-1 ring-white/70 max-md:order-2 max-md:mx-0 max-md:w-[min(42vw,170px)] max-md:max-w-none max-md:shrink-0 lg:order-2"
            onPanEnd={(_, info) => {
              if (info.offset.x < -50) go(pos + 1);
              if (info.offset.x > 50) go(pos - 1);
            }}
          >
            <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(circle,#fff_0%,rgba(255,255,255,.9)_45%,rgba(255,255,255,0)_72%)]" />
            <div className="pointer-events-none absolute inset-[9%] rounded-full border border-[#efe3cb]" />
            <AnimatePresence mode="wait">
              <motion.div
                key={p.id}
                className="absolute inset-[6%] drop-shadow-[0_16px_20px_rgba(71,48,16,0.15)]"
                initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 80vw, 420px"
                  className="object-contain"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>
          </div>

          {/* ---------- INFO ---------- */}
          <div className="order-2 text-center max-md:order-2 lg:order-3 lg:text-left">
            <AnimatePresence mode="wait">
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4 }}
              >
                <div className="font-display text-[clamp(44px,5vw,64px)] font-bold leading-none text-[#8f2f1c]">
                  {bn(active + 1)}
                </div>
                <h3 className="mt-3 text-[22px] font-semibold text-[#8f2f1c] md:text-[24px]">
                  {unitName}
                </h3>
                <div className="mt-5 flex items-baseline justify-center gap-3 lg:justify-start">
                  <strong className="font-display text-[34px] font-bold text-[#1f2747]">
                    ৳{p.price.toLocaleString("bn-BD")}
                  </strong>
                  {p.oldPrice && (
                    <del className="text-[14px] text-[#999]">
                      ৳{p.oldPrice.toLocaleString("bn-BD")}
                    </del>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              onClick={() => add(p)}
              className="mt-6 inline-flex h-[52px] items-center gap-4 rounded-full bg-[#a93d27] pl-6 pr-[5px] text-[15px] font-semibold text-white shadow-[0_10px_22px_rgba(169,61,39,0.25)] transition hover:-translate-y-0.5 hover:bg-[#962f1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a93d27]"
            >
              অর্ডারে যোগ করুন
              <span className="grid h-[42px] w-[42px] place-items-center rounded-full bg-[#fbeee0] text-[#a93d27]">
                <Plus size={20} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}