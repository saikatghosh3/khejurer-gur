"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const R = 25;
const CIRCUMFERENCE = 2 * Math.PI * R;

export default function ScrollToTop() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(p);
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      aria-label="উপরে যান"
      title="উপরে যান"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`group fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#fef6e4] text-[#a63f27] shadow-[0_10px_26px_rgba(90,40,20,0.24)] ring-1 ring-[#e6d4b8] transition-all duration-300 hover:-translate-y-1 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63f27] max-md:bottom-4 max-md:right-4 ${
        visible ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-3 scale-90 opacity-0"
      }`}
    >
      {/* scroll-progress ring */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="28" cy="28" r={R} stroke="#ecdcc4" strokeWidth="3" />
        <circle
          cx="28"
          cy="28"
          r={R}
          stroke="#a63f27"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
        />
      </svg>

      <ArrowUp
        size={20}
        strokeWidth={2.6}
        className="relative transition-transform duration-300 group-hover:-translate-y-0.5"
      />
    </button>
  );
}
