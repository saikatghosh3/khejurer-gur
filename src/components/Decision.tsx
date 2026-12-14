import { AlertTriangle, ArrowUpRight, Check, ShieldCheck, X } from "lucide-react";
import Reveal from "./Reveal";

const RUST = "#a63f27";
const DARK = "#7a2412";

const badPoints = [
  "হাইড্রোজ / গ্লুকোজ মেশানো",
  "কৃত্রিম রঙ ও কেমিক্যাল",
  "পানির ভাগ বেশি, স্বাদ কম",
  "উৎস ও মান অনিশ্চিত",
];

const goodPoints = [
  "১০০% খেজুরের রস, কোনো মেশানো নেই",
  "নিজস্ব ৮০০+ খেজুরগাছের বাগান",
  "কোনো প্রিজারভেটিভ বা কৃত্রিম রঙ নেই",
  "স্বচ্ছ প্রক্রিয়া, ন্যায্য দাম",
];

export default function Decision() {
  return (
    <section className="relative overflow-hidden bg-[#faf3e6] px-4 py-[76px] max-md:py-[52px]">
      {/* soft decorative rings */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-28 top-8 h-64 w-64 rounded-full border border-[#a63f27]/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full border border-[#a63f27]/10"
      />

      <div className="relative mx-auto max-w-[960px]">
        {/* heading */}
        <Reveal>
          <div className="mx-auto max-w-[600px] px-3 text-center">
            <span
              className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[.5px]"
              style={{ color: RUST }}
            >
              ✦ সিদ্ধান্ত আপনার
            </span>
            <h2 className="section-title mt-2 text-[#a8301f]">
              সস্তায় ভেজাল, নাকি ন্যায্য দামে খাঁটি?
            </h2>
            <p className="section-desc mx-auto mt-3 max-w-[520px] text-[#6d5a4c]">
              আমাদের গুড় উৎপাদন ও প্রক্রিয়াকরণের ধারা স্বচ্ছ ও উন্মুক্ত। পছন্দটা সম্পূর্ণ আপনার হাতে।
            </p>
          </div>
        </Reveal>

        {/* comparison */}
        <Reveal delay={0.1}>
          <div className="relative mt-9 grid gap-4 md:grid-cols-2 md:gap-8">
            {/* centre "নাকি" medallion */}
            <span
              aria-hidden
              className="absolute left-1/2 top-1/2 z-20 hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#5a1a10] text-[11px] font-bold text-white shadow-[0_8px_18px_rgba(60,20,10,0.3)] ring-4 ring-[#faf3e6] md:grid"
            >
              নাকি
            </span>

            {/* bad card */}
            <article className="rounded-[10px] bg-[#fffdf8] p-6 shadow-[0_10px_28px_rgba(90,40,20,0.06)] ring-1 ring-[#e6d4b8]">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f3e3da] text-[#b23a22]">
                  <AlertTriangle size={20} />
                </span>
                <div>
                  <span className="text-[10px] font-semibold tracking-wide text-[#9b7b70]">বাজারের সাধারণ</span>
                  <h3 className="text-[17px] font-bold leading-tight text-[#7a3a2a]">সস্তা ভেজাল গুড়</h3>
                </div>
              </div>

              <ul className="mt-5 flex flex-col gap-[10px]">
                {badPoints.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[13px] leading-[1.6] text-[#6d5a4c]">
                    <span className="mt-[1px] grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#f0d3c9] text-[#b23a22]">
                      <X size={11} strokeWidth={3} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </article>

            {/* good card */}
            <article className="relative overflow-hidden rounded-[10px] bg-[#fffdf8] p-6 shadow-[0_16px_36px_rgba(120,60,30,0.14)] ring-2 ring-[#e2b24a]">
              <span className="absolute right-0 top-0 rounded-bl-[10px] rounded-tr-[10px] bg-[#f5b83d] px-3 py-1 text-[10px] font-bold text-[#4a1a0e]">
                আমাদের গুড়
              </span>
              <div className="flex items-center gap-3">
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white"
                  style={{ backgroundColor: RUST }}
                >
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <span className="text-[10px] font-semibold tracking-wide text-[#a87a3a]">নবান্ন গুড়</span>
                  <h3 className="text-[17px] font-bold leading-tight" style={{ color: DARK }}>
                    খাঁটি খেজুরের গুড়
                  </h3>
                </div>
              </div>

              <ul className="mt-5 flex flex-col gap-[10px]">
                {goodPoints.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[13px] font-medium leading-[1.6] text-[#4a2a1c]">
                    <span
                      className="mt-[1px] grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"
                      style={{ backgroundColor: RUST }}
                    >
                      <Check size={11} strokeWidth={3} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </Reveal>

        {/* CTA */}
        <Reveal delay={0.18}>
          <div className="mt-8 text-center">
            <a
              href="#order"
              className="inline-flex h-[52px] items-center gap-3 rounded-full bg-[#a93d27] pl-6 pr-[6px] text-[14px] font-bold text-white shadow-[0_12px_26px_rgba(169,61,39,0.28)] transition hover:-translate-y-0.5 hover:bg-[#962f1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a93d27]"
            >
              আসল গুড় অর্ডার করুন
              <span className="grid h-[40px] w-[40px] place-items-center rounded-full bg-[#fbeee0] text-[#a93d27]">
                <ArrowUpRight size={18} />
              </span>
            </a>
            <p className="mt-3 text-[11px] tracking-wide text-[#8a7a6a]">
              ক্যাশ অন ডেলিভারি · পণ্য হাতে পেয়ে মূল্য পরিশোধ
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
