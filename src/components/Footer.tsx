import Link from "next/link";
import { Phone, MessageCircle, ArrowUpRight } from "lucide-react";
import Logo from "./Logo";

const RUST = "#a63f27";
const CREAM = "#fef6e4";
const INK = "#2a1a14";

// repeating snowflake pattern for the rust background
const flake = (x: number, y: number) =>
  [0, 45, 90, 135]
    .map(
      (r) =>
        `<line x1='${x}' y1='${y - 9}' x2='${x}' y2='${y + 9}' transform='rotate(${r} ${x} ${y})' stroke='%23ffffff' stroke-opacity='.14' stroke-width='3' stroke-linecap='round'/>`,
    )
    .join("");

const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='126' height='126'>${flake(20, 20)}${flake(83, 83)}<circle cx='83' cy='20' r='1.5' fill='white' fill-opacity='.14'/><circle cx='20' cy='83' r='1.5' fill='white' fill-opacity='.14'/></svg>`,
).replace(/%2523/g, "%23")}")`;

export default function Footer() {
  return (
    <footer
      className="px-4 pb-[100px] pt-[46px] text-center max-md:pb-14 max-md:pt-9"
      style={{ backgroundColor: RUST, backgroundImage: PATTERN }}
    >
      <div className="mx-auto flex max-w-[420px] flex-col items-center">
        {/* brand + tagline */}
        <div className="scale-[.6]">
          <Logo variant="light" />
        </div>
        <p className="mt-2 text-[13px] font-bold leading-[1.6] text-white">
          আপনার কষ্টে অর্জিত টাকায় সেরাটা কিনুন / নবান্ন গুড় - থেকে!
        </p>

        {/* card */}
        <div
          className="relative mt-5 w-full px-6 pb-4 pt-6 max-md:w-[calc(100vw-32px)] max-md:max-w-[420px]"
          style={{ backgroundColor: CREAM, color: INK }}
        >
          {/* scalloped top edge */}
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-[6px]"
            style={{
              backgroundImage: `radial-gradient(circle at 4px -1px, ${RUST} 3.5px, transparent 4px)`,
              backgroundSize: "8px 6px",
              backgroundRepeat: "repeat-x",
            }}
          />

          {/* contact row */}
          <div className="grid grid-cols-2 border-y" style={{ borderColor: INK }}>
            {/* call */}
            <a href="tel:09612345678" className="group px-[14px] py-3 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold">০১</span>
                <span className="text-[18px] leading-none" style={{ color: "#d9a79b" }}>
                  ✱
                </span>
                <span
                  className="grid h-[34px] w-[34px] place-items-center rounded-full text-white"
                  style={{
                    backgroundColor: RUST,
                    boxShadow: `0 0 0 4px #f3d9cf`,
                  }}
                >
                  <Phone className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4 text-[13px] font-bold">কল করুন</div>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold">
                09612345678
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </div>
            </a>

            {/* whatsapp */}
            <a
              href="https://wa.me/8801712345678"
              className="group border-l-2 border-dotted px-[14px] py-3 text-left"
              style={{ borderColor: INK }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold">০২</span>
                <span className="text-[18px] leading-none" style={{ color: "#d9a79b" }}>
                  ✱
                </span>
                <span
                  className="grid h-[34px] w-[34px] place-items-center rounded-full text-white"
                  style={{
                    backgroundColor: "#25d366",
                    boxShadow: `0 0 0 4px #cdeedb`,
                  }}
                >
                  <MessageCircle className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-4 text-[13px] font-medium" style={{ color: RUST }}>
                হোয়াটসঅ্যাপে লিখুন
              </div>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold">
                8801712345678
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </div>
            </a>
          </div>

          {/* ornament divider */}
          <div className="mt-5 flex items-center gap-2 px-2" aria-hidden>
            <span className="flex-1 border-t border-dashed" style={{ borderColor: INK }} />
            <span className="h-[5px] w-[5px] rounded-full" style={{ backgroundColor: INK }} />
            <span className="text-[14px] leading-none">✹</span>
            <span className="h-[5px] w-[5px] rounded-full" style={{ backgroundColor: INK }} />
            <span className="flex-1 border-t border-dashed" style={{ borderColor: INK }} />
          </div>

          <p className="mt-4 text-[12px] font-medium">
            ক্যাশ অন ডেলিভারি · পণ্য হাতে পেয়ে মূল্য পরিশোধ
          </p>

          <nav className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[12px]">
            {[
              { label: "অর্ডার ট্র্যাক", href: "/track" },
              { label: "প্রাইভেসি পলিসি", href: "/privacy-policy" },
              { label: "রিটার্ন পলিসি", href: "/return-policy" },
              { label: "শর্তাবলি", href: "/terms" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="underline underline-offset-4">
                {l.label}
              </Link>
            ))}
          </nav>

          <p className="mt-4 text-[9px]">© ২০২৬ নবান্ন গুড়। সর্বস্বত্ব সংরক্ষিত।</p>

          <div className="mt-3 flex items-center justify-center gap-3 text-[11px]" style={{ color: RUST }}>
            <span>Built with</span>
            <span className="h-4 w-px" style={{ backgroundColor: INK, opacity: 0.5 }} />
            <span className="flex items-center gap-1 font-bold tracking-wide" style={{ color: INK }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={RUST} strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M7 17c6 0 10-3 10-8M7 12c4 0 6-2 6-5" />
              </svg>
              CodeSolver Tech
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}