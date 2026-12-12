"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { orchardImage, products } from "@/data/products";

/**
 * Scroll-driven "গুড়ের গল্প" path.
 * A little gachhi (date-palm tapper) walks along the winding path as you scroll.
 * Coordinates below are the original design's pixel space (viewBox 430 100 420 600).
 */

const VB = { x: 430, y: 100, w: 420, h: 600 };

const PATH_D =
  "M640,110 C690,125 760,150 744,205 C728,262 531,330 531,396 C531,462 744,520 744,586 C744,630 690,665 640,680";

const DOTS = [
  { x: 744, y: 205 },
  { x: 531, y: 396 },
  { x: 744, y: 586 },
];

// `at` = scroll progress (0–1) at which the step becomes fully visible
const steps = [
  { tag: "ভোরে", title: "গাছিরা খেজুরের রস নামান", img: orchardImage, x: 450, y: 125, align: "left", at: 0.04 },
  { tag: "বাগানে", title: "৮০০+ খেজুরগাছ, ৭০+ গাছি", img: products[3].image, x: 690, y: 317, align: "right", at: 0.38 },
  { tag: "তারপর", title: "তৈরি হয় সুস্বাদু গুড়", img: products[2].image, x: 450, y: 505, align: "left", at: 0.7 },
] as const;

const D = 150; // circle diameter in design px
const pctX = (v: number) => `${((v - VB.x) / VB.w) * 100}%`;
const pctY = (v: number) => `${((v - VB.y) / VB.h) * 100}%`;

export default function Process() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const manRef = useRef<SVGGElement>(null);
  const legARef = useRef<SVGLineElement>(null);
  const legBRef = useRef<SVGLineElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const path = pathRef.current;
    const man = manRef.current;
    if (!path || !man) return;

    const total = path.getTotalLength();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = reduce ? 0.5 : 0;
    let current = target;
    let raf = 0;
    let lastBucket = -1;

    const readScroll = () => {
      const el = wrapRef.current;
      if (!el || reduce) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // man starts at the top when the block hits ~65% of the viewport, ends at the bottom around 35%
      const p = (vh * 0.65 - r.top) / (r.height + vh * 0.3);
      target = Math.min(1, Math.max(0, p));
    };

    const place = (p: number) => {
      const pt = path.getPointAtLength(p * total);
      // walking bob + leg swing based on distance travelled
      const phase = p * total * 0.35;
      const bob = Math.abs(Math.sin(phase)) * -1.6;
      man.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${(pt.y + bob).toFixed(2)})`);
      const swing = Math.sin(phase) * 22;
      legARef.current?.setAttribute("transform", `rotate(${swing} 0 -8)`);
      legBRef.current?.setAttribute("transform", `rotate(${-swing} 0 -8)`);
    };

    const tick = () => {
      current += (target - current) * 0.12; // smooth follow
      if (Math.abs(target - current) < 0.0004) current = target;
      place(current);
      const bucket = Math.round(current * 100);
      if (bucket !== lastBucket) {
        lastBucket = bucket;
        setProgress(current);
      }
      raf = requestAnimationFrame(tick);
    };

    readScroll();
    current = target;
    place(current);
    setProgress(current);
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
    };
  }, []);

  return (
    <section className="bg-[#f8f3e8] px-4 py-[76px] max-md:py-[52px]">
      {/* Heading */}
      <div className="mx-auto mb-8 max-w-[620px] text-center">
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[.5px]">
          <span className="text-[#a63f27]">✦</span>
          <span className="text-[#9a3516]">গুড়ের গল্প</span>
        </span>
        <h2 className="section-title mt-2 text-[#8a2a12]">
          নিজেদের ৮০০+ খেজুরগাছের বাগান থেকে
        </h2>
      </div>

      {/* Path + steps */}
      <div
        ref={wrapRef}
        className="relative mx-auto w-full max-w-[440px]"
        style={{ aspectRatio: `${VB.w} / ${VB.h}` }}
      >
        <svg
          viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {/* road */}
          <path d={PATH_D} fill="none" stroke="#cdb28a" strokeWidth="18" strokeLinecap="round" />
          <path d={PATH_D} fill="none" stroke="#dcc29b" strokeWidth="13" strokeLinecap="round" />
          {/* dotted centre line */}
          <path
            ref={pathRef}
            d={PATH_D}
            fill="none"
            stroke="#fbf4e4"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="0.1 6"
          />
          {/* stops */}
          {DOTS.map((d) => (
            <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r="6" fill="#a8301f" />
          ))}

          {/* the walking gachhi (feet at 0,0) */}
          <g ref={manRef}>
            <g transform="translate(0 0)">
              {/* legs */}
              <line ref={legARef} x1="0" y1="-8" x2="0" y2="0" stroke="#c98a5a" strokeWidth="2.2" strokeLinecap="round" />
              <line ref={legBRef} x1="0" y1="-8" x2="0" y2="0" stroke="#c98a5a" strokeWidth="2.2" strokeLinecap="round" />
              {/* lungi */}
              <path d="M-4.5,-8 L4.5,-8 L5.5,-16 L-5.5,-16 Z" fill="#4c9a4a" />
              {/* shirt */}
              <rect x="-5" y="-25" width="10" height="10" rx="2" fill="#f2c14e" />
              {/* head + hat */}
              <circle cx="0" cy="-29" r="3.6" fill="#c98a5a" />
              <path d="M-5.5,-30 Q0,-37 5.5,-30 Z" fill="#8a2a12" />
              {/* bamboo carrying pole */}
              <line x1="-15" y1="-25" x2="15" y2="-25" stroke="#7a4a22" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="-13" y1="-25" x2="-13" y2="-19" stroke="#7a4a22" strokeWidth="0.8" />
              <line x1="13" y1="-25" x2="13" y2="-19" stroke="#7a4a22" strokeWidth="0.8" />
              {/* pots */}
              <ellipse cx="-13" cy="-16.5" rx="3.6" ry="3.8" fill="#c8452a" />
              <ellipse cx="13" cy="-16.5" rx="3.6" ry="3.8" fill="#c8452a" />
            </g>
          </g>
        </svg>

        {steps.map((s) => {
          const visible = progress >= s.at;
          const right = s.align === "right";
          return (
            <article
              key={s.title}
              className="absolute flex flex-col"
              style={{
                left: pctX(s.x),
                top: pctY(s.y),
                width: `${(D / VB.w) * 100}%`,
                opacity: visible ? 1 : 0.25,
                transform: visible ? "none" : "translateY(10px)",
                transition: "opacity .6s ease, transform .6s ease",
              }}
            >
              <div
                className="relative aspect-square w-full overflow-hidden rounded-full"
                style={{
                  WebkitMaskImage: "radial-gradient(closest-side, #000 80%, transparent 100%)",
                  maskImage: "radial-gradient(closest-side, #000 80%, transparent 100%)",
                }}
              >
                <Image src={s.img} alt={s.title} fill sizes="160px" className="object-cover" />
              </div>
              <div className={`w-max ${right ? "self-end text-right" : "self-start text-left"}`}>
                <small className="mt-1 block text-[8px] leading-none text-[#a8301f]">{s.tag}</small>
                <h3 className="mt-[3px] whitespace-nowrap text-[13px] font-bold leading-tight text-[#8a2a12]">
                  {s.title}
                </h3>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}