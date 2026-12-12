"use client";
import Link from "next/link";
import { ShoppingBag, Menu, X } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import Logo from "./Logo";

/* নেভ আইটেম এখান থেকে বদলান */
const links = [
  { href: "/#story", label: "আমাদের গল্প" },
  { href: "/#products", label: "আমাদের গুড়" },
  { href: "/#quality", label: "আমাদের মান" },
  { href: "/#reviews", label: "গ্রাহক মতামত" },
  { href: "/#order", label: "অর্ডার" },
];

/* ───────── বাঁশের রঙ ও টেক্সচার ───────── */
const SPECKLE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='310' height='82'>${[
    [18, 14, 8],
    [74, 62, 6],
    [131, 22, 9],
    [190, 66, 7],
    [244, 12, 6],
    [286, 52, 8],
    [102, 40, 5],
    [220, 38, 5],
  ]
    .map(([x, y, w]) => `<rect x='${x}' y='${y}' width='${w}' height='1.7' rx='.85' fill='black' fill-opacity='.17'/>`)
    .join("")}</svg>`,
)}")`;

const STALK_BG = `${SPECKLE}, repeating-linear-gradient(90deg, rgba(255,255,255,.045) 0 1px, transparent 1px 9px), linear-gradient(180deg,#3d601e 0%,#6c9a40 13%,#96c262 30%,#6b9b40 52%,#4e7c2b 78%,#385a1b 100%)`;

const VSTALK =
  "max-md:bg-[linear-gradient(90deg,#3a5c1d_0%,#96c262_28%,#6b9b40_58%,#385a1b_100%)]";

/* ───────── পাতা ও ডাল ───────── */
const LEAF = "M0 0C8-7 22-8 34 0 22 8 8 7 0 0Z";
const GREENS = ["#6fa23f", "#5a8c33", "#86b650", "#4f8130"];

type L = [x: number, y: number, rot: number, scale: number];

function Branch({
  leaves,
  twig,
  className = "",
}: {
  leaves: L[];
  twig: string;
  className?: string;
}) {
  return (
    <svg aria-hidden viewBox="0 0 90 80" className={`pointer-events-none absolute overflow-visible ${className}`}>
      <path d={twig} stroke="#3f6320" strokeWidth="3" strokeLinecap="round" fill="none" />
      {leaves.map(([x, y, r, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d={LEAF} fill={GREENS[i % GREENS.length]} />
          <path d="M1 0H31" stroke="#2f4f17" strokeWidth=".8" strokeOpacity=".55" />
        </g>
      ))}
    </svg>
  );
}

/* ডাল-এর ধরন (নিচের দিকে ঝুলে থাকা) */
const BR_A = {
  twig: "M3 0C8 14 12 26 24 40",
  leaves: [
    [8, 14, 25, 0.95],
    [10, 22, 125, 0.9],
    [18, 32, 20, 0.85],
    [20, 34, 135, 0.8],
    [24, 40, 70, 1.05],
    [24, 40, 110, 0.95],
  ] as L[],
};
const BR_B = {
  twig: "M3 0C4 12 8 24 6 42",
  leaves: [
    [4, 12, 140, 0.85],
    [5, 20, 30, 0.9],
    [6, 30, 130, 0.85],
    [7, 34, 40, 0.8],
    [6, 42, 85, 1.05],
  ] as L[],
};

/* ───────── বাঁশের গিঁট (joint) ─────────
   inNav=true হলে মোবাইলে আড়াআড়ি (ঝুলন্ত বাঁশের জন্য), নইলে সবসময় খাড়া */
function Joint({
  children,
  inNav = false,
  className = "",
}: {
  children?: React.ReactNode;
  inNav?: boolean;
  className?: string;
}) {
  const base =
    "relative z-10 w-[16px] shrink-0 self-start rounded-b-[7px] shadow-[inset_2px_0_0_rgba(255,255,255,.38),inset_-2px_0_0_rgba(0,0,0,.28),0_3px_4px_rgba(20,40,5,.3)]";
  const vertical = "h-[92px] max-md:h-[76px] bg-[linear-gradient(90deg,#2c4713_0%,#6f9d43_28%,#86b455_48%,#4a7628_75%,#2a4412_100%)]";
  const horizontal =
    "h-[92px] max-md:h-[14px] max-md:w-[calc(100%+16px)] max-md:self-center max-md:rounded-[4px] max-md:shadow-[inset_0_2px_0_rgba(255,255,255,.38),inset_0_-2px_0_rgba(0,0,0,.28),0_2px_3px_rgba(20,40,5,.3)] max-md:bg-[linear-gradient(180deg,#2c4713_0%,#6f9d43_28%,#86b455_48%,#4a7628_75%,#2a4412_100%)] bg-[linear-gradient(90deg,#2c4713_0%,#6f9d43_28%,#86b455_48%,#4a7628_75%,#2a4412_100%)]";
  return (
    <span aria-hidden className={`${base} ${inNav ? horizontal : vertical} ${className}`}>
      {children}
    </span>
  );
}

export default function Header({
  count,
  onCart,
}: {
  count: number;
  onCart: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  /* স্ক্রল করলে যে সেকশনে আছি সেটা হাইলাইট */
  useEffect(() => {
    const ids = links.map((l) => l.href.split("#")[1]).filter(Boolean);
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) {
      setActive("");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    /* পুরো হেডারটাই একটা বাঁশ */
    <header
      className="sticky top-0 z-50 flex h-[82px] items-stretch drop-shadow-[0_4px_4px_rgba(30,50,10,.32)] max-md:h-[68px]"
      style={{ backgroundImage: STALK_BG, backgroundSize: "310px 82px, auto, auto" }}
    >
      {open && (
        <button
          aria-hidden
          tabIndex={-1}
          className="fixed inset-0 -z-10 cursor-default md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* বাম প্রান্তের ডাল */}
      <Branch {...BR_B} className="left-[26px] top-[68px] h-[64px] w-[58px] max-md:left-[10px] max-md:top-[54px]" />

      {/* সেগমেন্ট ১: লোগো */}
      <div className="flex flex-1 items-center whitespace-nowrap pl-[max(24px,calc((100vw-1280px)/2+24px))] max-md:pl-5">
        <Logo variant="light" href="/" />
      </div>

      <Joint>
        <Branch {...BR_A} className="left-[6px] top-[84px] h-[62px] w-[72px] max-md:hidden" />
      </Joint>

      {/* নেভ আইটেম: ডেস্কটপে বাঁশের সেগমেন্ট, মোবাইলে ঝুলন্ত বাঁশ */}
      <nav
        aria-label="Main"
        className={`${
          open ? "max-md:flex" : "max-md:hidden"
        } md:contents max-md:absolute max-md:right-4 max-md:top-[calc(100%-1px)] max-md:w-[210px] max-md:flex-col max-md:rounded-b-[28px] max-md:drop-shadow-[0_8px_8px_rgba(30,50,10,.3)]`}
      >
        <Branch
          {...BR_A}
          className="right-[calc(100%-12px)] top-[130px] h-[62px] w-[72px] -scale-x-100 md:hidden"
        />
        {links.map((l, i) => {
          const isActive = active === l.href;
          return (
            <Fragment key={l.href}>
              {i > 0 && (
                <Joint inNav>
                  {i === 2 && (
                    <Branch {...BR_B} className="-left-[26px] top-[84px] h-[58px] w-[52px] max-md:hidden" />
                  )}
                </Joint>
              )}
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "true" : undefined}
                className={`relative flex items-center whitespace-nowrap px-[22px] text-[14px] max-lg:px-[13px] max-lg:text-[13px] font-semibold tracking-[.2px] [text-shadow:0_1px_1px_rgba(25,45,8,.6)] transition-[background-color,color] hover:bg-white/10 hover:text-[#ffe9a8] max-md:h-[52px] max-md:w-full max-md:justify-center max-md:px-3 ${VSTALK} ${
                  i === links.length - 1 ? "max-md:rounded-b-[28px]" : ""
                } ${isActive ? "text-[#ffe9a8]" : "text-[#fffaf0]"} after:absolute after:bottom-[9px] after:h-[3px] after:w-[3px] after:rounded-full after:bg-[#ffe9a8] after:transition-opacity max-md:after:bottom-[6px] ${
                  isActive ? "after:opacity-100" : "after:opacity-0"
                }`}
              >
                <span aria-hidden className="absolute left-[14px] top-[10px] h-[2px] w-[7px] rounded-full bg-black/15 md:hidden" />
                <span aria-hidden className="absolute bottom-[12px] right-[16px] h-[2px] w-[5px] rounded-full bg-black/15 md:hidden" />
                {l.label}
              </Link>
            </Fragment>
          );
        })}
      </nav>

      <Joint className="max-md:hidden">
        <Branch {...BR_A} className="left-[6px] top-[84px] h-[62px] w-[72px]" />
      </Joint>

      {/* সেগমেন্ট শেষ: কার্ট + মেনু */}
      <div className="flex flex-1 items-center justify-end gap-3 max-md:flex-none pr-[max(24px,calc((100vw-1280px)/2+24px))] max-md:pr-4">
        <button
          className="flex cursor-pointer items-center gap-2 rounded-[30px] border border-[#2f4a15]/40 bg-[#fff6e0] px-[15px] py-2.5 text-green shadow-[inset_0_1px_0_#fff,0_2px_3px_rgba(20,40,5,.35)] max-md:px-2.5 max-md:py-2"
          onClick={onCart}
        >
          <ShoppingBag size={18} /> <span className="max-md:hidden">কার্ট</span>
          <b className="grid h-5 w-5 place-items-center rounded-full bg-green text-[11px] text-white">{count}</b>
        </button>
        <button
          className="hidden h-9 w-9 place-items-center rounded-full border-0 bg-[#fff6e0] text-green shadow-[inset_0_1px_0_#fff,0_2px_3px_rgba(20,40,5,.35)] max-md:grid"
          onClick={() => setOpen(!open)}
          aria-label="menu"
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* ডান প্রান্তের ডাল */}
      <Branch
        {...BR_A}
        className="right-[34px] top-[68px] h-[68px] w-[76px] -scale-x-100 max-md:hidden"
      />
    </header>
  );
}