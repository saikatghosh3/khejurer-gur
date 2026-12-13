"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const RUST = "#a63f27";
const GOLD = "#e2a93c";
const HOLD = 1500;

/* signature snowflake strip (same family as the footer / decision band) */
const flake = (x: number, y: number) =>
  [0, 45, 90, 135]
    .map(
      (r) =>
        `<line x1='${x}' y1='${y - 5}' x2='${x}' y2='${y + 5}' transform='rotate(${r} ${x} ${y})' stroke='${RUST}' stroke-opacity='.55' stroke-width='1.4' stroke-linecap='round'/>`,
    )
    .join("");
const FLAKES = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'>${flake(10, 10)}${flake(30, 30)}</svg>`,
)}")`;

function Leaf() {
  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden>
      <path d="M11 36C11 22 22 11 38 11c0 16-11 27-27 25z" fill={RUST} />
      <path
        d="M17 30Q27 26 34 17"
        fill="none"
        stroke={GOLD}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Dots({ reduced }: { reduced: boolean }) {
  if (reduced) return <span aria-hidden>…</span>;
  return (
    <span className="ml-1 inline-flex items-end gap-[3px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-[3px] w-[3px] rounded-full bg-[#b08a58]"
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

export default function Loader() {
  const [show, setShow] = useState(true);
  const [reduced, setReduced] = useState(false);
  const pathname = usePathname();
  const isAdmin = Boolean(pathname?.startsWith("/admin"));

  useEffect(() => {
    if (isAdmin) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const t = window.setTimeout(() => {
      document.body.style.overflow = prev;
      setShow(false);
    }, mq.matches ? 650 : HOLD);

    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          id="site-loader"
          role="status"
          aria-live="polite"
          aria-label="ওয়েবসাইট লোড হচ্ছে"
          className="fixed inset-0 z-[200] grid place-items-center overflow-hidden bg-[#faf3e6]"
          exit={{ opacity: 0, transition: { duration: 0.55, ease: "easeInOut" } }}
        >
          {/* warm glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,#fff6e2_0%,transparent_62%)]"
          />
          {/* faint flake strips */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-12 opacity-[0.12]"
            style={{ backgroundImage: FLAKES }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rotate-180 opacity-[0.12]"
            style={{ backgroundImage: FLAKES }}
          />

          <motion.div
            className="relative flex flex-col items-center"
            initial={reduced ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* seal */}
            <div className="relative h-[148px] w-[148px]">
              {/* rotating dashed ring */}
              <motion.svg
                viewBox="0 0 160 160"
                className="absolute inset-0 h-full w-full"
                animate={reduced ? undefined : { rotate: 360 }}
                transition={{ duration: 18, ease: "linear", repeat: Infinity }}
                aria-hidden
              >
                <circle
                  cx="80"
                  cy="80"
                  r="74"
                  fill="none"
                  stroke={RUST}
                  strokeOpacity="0.18"
                  strokeWidth="1.5"
                  strokeDasharray="2 8"
                  strokeLinecap="round"
                />
              </motion.svg>

              {/* progress ring */}
              <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
                <defs>
                  <linearGradient id="loader-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={RUST} />
                    <stop offset="1" stopColor={GOLD} />
                  </linearGradient>
                </defs>
                <circle cx="80" cy="80" r="64" fill="none" stroke="#e8d7bd" strokeWidth="2.5" />
                <motion.circle
                  cx="80"
                  cy="80"
                  r="64"
                  fill="none"
                  stroke="url(#loader-grad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1 1"
                  initial={{ strokeDashoffset: 1 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: reduced ? 0.5 : HOLD / 1000, ease: "easeInOut" }}
                />
              </svg>

              {/* inner seal */}
              <motion.div
                className="absolute inset-[26px] grid place-items-center rounded-full bg-[#fffaf0] shadow-[0_16px_44px_rgba(120,60,30,0.18)] ring-1 ring-[#ecdcc4]"
                animate={reduced ? undefined : { scale: [1, 1.04, 1] }}
                transition={{ duration: 1.8, ease: "easeInOut", repeat: Infinity }}
              >
                <Leaf />
              </motion.div>
            </div>

            {/* wordmark */}
            <div className="mt-7 text-center">
              <p className="text-[19px] font-bold leading-none" style={{ color: RUST }}>
                খেজুরের গুড়
              </p>
              <p className="mt-2 font-display text-[8.5px] font-semibold tracking-[3.2px] text-[#b08a58]">
                FRESH FOOD
              </p>
            </div>

            {/* status */}
            <p className="mt-6 flex items-center text-[12px] font-medium text-[#8a7a6a]">
              প্রস্তুত হচ্ছে
              <Dots reduced={reduced} />
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
