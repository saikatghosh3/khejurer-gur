import Link from "next/link";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import Footer from "@/components/Footer";

const RUST = "#a63f27";

const suggestions = [
  { label: "আমাদের গল্প", href: "/#story" },
  { label: "আমাদের গুড়", href: "/#products" },
  { label: "আমাদের মান", href: "/#quality" },
  { label: "গ্রাহক মতামত", href: "/#reviews" },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf3e6]">
      <main className="flex flex-1 items-center justify-center px-4 py-14">
        <div className="mx-auto max-w-[580px] text-center">
          {/* illustration */}
          <div className="relative mx-auto w-[210px]">
            <span
              aria-hidden
              className="absolute -inset-2 rotate-[-3deg] rounded-[16px]"
              style={{ backgroundColor: "#d9a79b" }}
            />
            <div className="relative rounded-[12px] bg-[#fef6e4] p-3 shadow-[0_16px_40px_rgba(120,60,30,0.2)] ring-1 ring-[#e6d4b8]">
              <div className="grid place-items-center rounded-[8px] bg-[#faf3e6] py-4">
                <svg viewBox="0 0 160 160" className="h-[140px] w-[140px]" fill="none" aria-hidden>
                  {/* hanging rope + ring */}
                  <path d="M80 8v34" stroke="#b98a7e" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <circle cx="80" cy="45" r="4.5" fill={RUST} />
                  {/* pot neck */}
                  <path d="M54 58c16-7 36-7 52 0l-6 10c-13-4-27-4-40 0Z" fill="#7a2412" />
                  {/* pot body */}
                  <path
                    d="M48 66c-9 26-6 54 32 58 38-4 41-32 32-58-19-7-45-7-64 0Z"
                    fill={RUST}
                  />
                  {/* rim */}
                  <ellipse cx="80" cy="64" rx="32" ry="8" fill="#5a1a10" />
                  <ellipse cx="80" cy="63" rx="22" ry="5" fill="#3a0f08" />
                  {/* shine */}
                  <path
                    d="M62 84c-3 13-2 25 4 33"
                    stroke="#c9664a"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    opacity=".55"
                  />
                  {/* question mark */}
                  <path
                    d="M72 84c0-6 5-10 11-10s11 4 11 10c0 4-2 6-6 8-2 1-3 2-3 5"
                    stroke="#f5d9a8"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <circle cx="84" cy="106" r="2.6" fill="#f5d9a8" />
                  {/* sparkles */}
                  <path d="M124 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#f5d9a8" opacity=".8" />
                  <path d="M34 92l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" fill="#f5d9a8" opacity=".7" />
                </svg>
              </div>
            </div>

            {/* 404 stamp */}
            <span
              aria-hidden
              className="absolute -right-4 -top-4 grid h-[66px] w-[66px] rotate-[12deg] place-items-center rounded-full border-2 border-dashed bg-[#fef6e4] text-center shadow-[0_6px_16px_rgba(120,60,30,0.2)]"
              style={{ borderColor: RUST, color: RUST }}
            >
              <span className="block text-[8px] font-bold leading-none">পাতা</span>
              <span className="mt-[3px] block font-display text-[18px] font-bold leading-none">
                ৪০৪
              </span>
            </span>
          </div>

          <span
            className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[.5px]"
            style={{ color: RUST }}
          >
            ✦ ৪০৪ — পথ হারিয়েছে
          </span>
          <h1 className="section-title mt-3 text-[#a8301f]">
            উফ! পাতাটা খুঁজে পাওয়া যাচ্ছে না।
          </h1>
          <p className="mx-auto mt-3 max-w-[440px] text-[13px] leading-[1.85] text-[#6d5a4c]">
            আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি সরানো হয়েছে, নাম বদলেছে বা কখনোই ছিল না। নিচের লিংক থেকে
            শুরুর জায়গায় ফিরে যান।
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-[48px] items-center gap-2 rounded-full bg-[#a63f27] px-6 text-[14px] font-bold text-white shadow-[0_10px_22px_rgba(169,61,39,0.25)] transition hover:-translate-y-0.5 hover:bg-[#962f1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63f27]"
            >
              ← হোমে ফিরুন
            </Link>
            <Link
              href="/#order"
              className="inline-flex h-[48px] items-center gap-2 rounded-full border border-[#a63f27] px-6 text-[14px] font-bold text-[#a63f27] transition hover:-translate-y-0.5 hover:bg-[#f3e6d0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a63f27]"
            >
              গুড় অর্ডার করুন
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* popular links */}
          <div className="mt-9 rounded-[10px] bg-[#fef6e4] p-5 ring-1 ring-[#e6d4b8]">
            <h2 className="text-[12px] font-bold text-[#5a1a10]">জনপ্রিয় পাতাগুলো দেখুন</h2>
            <div className="mt-3 grid grid-cols-2 gap-2 text-left">
              {suggestions.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="group flex items-center justify-between gap-2 rounded-[6px] bg-white/60 px-3 py-2 text-[12px] font-medium text-[#6d5a4c] transition hover:bg-white hover:text-[#5a1a10]"
                >
                  {s.label}
                  <ArrowUpRight
                    size={13}
                    className="shrink-0 transition group-hover:translate-x-0.5"
                    style={{ color: RUST }}
                  />
                </Link>
              ))}
            </div>

            <div className="mt-4 flex flex-col items-center justify-center gap-2 border-t border-dashed border-[#e6d4b8] pt-3 text-[11px] text-[#8a7a6a] sm:flex-row sm:gap-4">
              <span>সাহায্য দরকার?</span>
              <a href="tel:09612345678" className="inline-flex items-center gap-1 font-semibold text-[#a63f27]">
                <Phone size={12} /> 09612345678
              </a>
              <a
                href="https://wa.me/8801712345678"
                className="inline-flex items-center gap-1 font-semibold text-[#a63f27]"
              >
                <MessageCircle size={12} /> হোয়াটসঅ্যাপ
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
