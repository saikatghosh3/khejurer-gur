"use client";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";
import Logo from "./Logo";

export default function Header({
  count,
  onCart,
}: {
  count: number;
  onCart: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 h-[82px] border-b border-[rgba(23,76,39,0.08)] bg-cream-bg max-md:h-[68px]">
      <div className="shell-wide flex h-full items-center justify-between">
        <Logo />
        <nav
          className={`flex gap-[34px] text-sm text-[#53584d] max-md:absolute max-md:inset-x-0 max-md:top-[68px] max-md:flex-col max-md:gap-5 max-md:bg-cream-bg max-md:p-[22px_25px] max-md:shadow-[0_12px_20px_#00000012] ${
            open ? "max-md:flex" : "max-md:hidden"
          }`}
        >
          <a href="#story" onClick={() => setOpen(false)} className="transition-colors hover:text-orange">
            আমাদের গল্প
          </a>
          <a href="#products" onClick={() => setOpen(false)} className="transition-colors hover:text-orange">
            আমাদের গুড়
          </a>
          <a href="#quality" onClick={() => setOpen(false)} className="transition-colors hover:text-orange">
            আমাদের মান
          </a>
          <a href="#reviews" onClick={() => setOpen(false)} className="transition-colors hover:text-orange">
            গ্রাহক মতামত
          </a>
          <a href="#order" onClick={() => setOpen(false)} className="transition-colors hover:text-orange">
            অর্ডার
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <button
            className="flex cursor-pointer items-center gap-2 rounded-[30px] border border-[#d8e1d5] bg-transparent px-[15px] py-2.5 text-green max-md:px-2.5 max-md:py-2"
            onClick={onCart}
          >
            <ShoppingBag size={18} /> <span className="max-md:hidden">কার্ট</span>
            <b className="grid h-5 w-5 place-items-center rounded-full bg-green text-[11px] text-white">
              {count}
            </b>
          </button>
          <button
            className="hidden border-0 bg-transparent text-green max-md:block"
            onClick={() => setOpen(!open)}
            aria-label="menu"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
