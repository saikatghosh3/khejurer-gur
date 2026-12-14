import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { orchardImage } from "@/data/products";
import NewsTicker from "./NewsTicker";
import Reveal from "./Reveal";

const RUST = "#a63f27";

const facts = [
  { k: "১০০%", v: "প্রাকৃতিক" },
  { k: "নিজস্ব", v: "খেজুর বাগান" },
  { k: "০", v: "প্রিজারভেটিভ" },
];

export default function Story() {
  return (
    <>
      <section id="story" className="relative overflow-hidden bg-[#faf3e6] px-3 py-[76px] max-md:py-[52px]">
        {/* soft corner accents */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full border border-[#a63f27]/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full border border-[#a63f27]/10"
        />

        <div className="mx-auto grid max-w-[1120px] items-center gap-12 lg:grid-cols-[1.02fr_.98fr] lg:gap-16">
          {/* text */}
          <Reveal>
            <div>
              <span
                className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[.5px]"
                style={{ color: RUST }}
              >
                ✦ আমাদের শিকড়ে ফিরে দেখা
              </span>

              <h2 className="section-title my-4 text-[#a8301f]">
                খেজুরের রস,
                <br />
                <span className="text-[#7a2a17]">একটি সুপরিচিত</span>
                <br />
                প্রাকৃতিক পানীয়
              </h2>

              {/* ornament divider */}
              <div className="flex items-center gap-2 py-1" aria-hidden>
                <span className="h-px w-10" style={{ backgroundColor: RUST, opacity: 0.5 }} />
                <span className="text-[10px]" style={{ color: RUST }}>
                  ✦
                </span>
                <span
                  className="h-px w-[120px]"
                  style={{ backgroundColor: RUST, opacity: 0.2 }}
                />
              </div>

              <p className="section-desc mt-4 max-w-[460px] text-[#4a2a1c]">
                একটি উপকরণ, শুধুই খেজুরের রস — প্রক্রিয়াভেদে তৈরি হয় ভিন্ন স্বাদের গুড়।
              </p>
              <p className="section-desc mt-3 max-w-[460px] text-[#6d5a4c]">
                প্রকৃতির নিজস্ব মিষ্টতা আর বাংলার ঐতিহ্যকে পৌঁছে দিতে আমরা যত্ন নিই প্রতিটি ধাপে।
              </p>

              {/* facts */}
              <div className="mt-7 flex flex-wrap gap-3">
                {facts.map((f) => (
                  <div
                    key={f.v}
                    className="flex items-center gap-2 rounded-[6px] border border-[#e6d4b8] bg-[#fef6e4] px-3 py-2 shadow-[0_4px_14px_rgba(120,70,30,0.06)]"
                  >
                    <b className="text-[16px] leading-none" style={{ color: RUST }}>
                      {f.k}
                    </b>
                    <span className="text-[11px] font-semibold text-[#5a3a2a]">{f.v}</span>
                  </div>
                ))}
              </div>

              <a
                href="#products"
                className="mt-8 inline-flex h-[50px] items-center gap-3 rounded-full bg-[#a93d27] pl-6 pr-[6px] text-[14px] font-semibold text-white shadow-[0_10px_22px_rgba(169,61,39,0.25)] transition hover:-translate-y-0.5 hover:bg-[#962f1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a93d27]"
              >
                আমাদের গুড়গুলো দেখুন
                <span className="grid h-[38px] w-[38px] place-items-center rounded-full bg-[#fbeee0] text-[#a93d27]">
                  <ArrowUpRight size={16} />
                </span>
              </a>
            </div>
          </Reveal>

          {/* image postcard */}
          <Reveal delay={0.15} className="max-md:order-first">
            <div className="relative mx-auto w-full max-w-[500px]">
              {/* rotated board behind */}
              <div
                aria-hidden
                className="absolute -inset-2 rotate-[-1.6deg] rounded-[12px]"
                style={{ backgroundColor: "#d9a79b" }}
              />

              <figure className="relative overflow-hidden rounded-[10px] bg-[#fef6e4] p-3 shadow-[0_18px_46px_rgba(120,60,30,0.22)]">
                <div className="relative h-[430px] overflow-hidden rounded-[6px] max-md:h-[320px]">
                  <Image
                    src={orchardImage}
                    alt="ভোরের খেজুর বাগান"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-[rgba(42,26,20,0.72)]" />
                  <figcaption className="absolute inset-x-5 bottom-5 z-[2] text-white">
                    <span className="font-display text-[10px] tracking-[2px] text-[#f3d9cf]">
                      FROM OUR OWN ORCHARD
                    </span>
                    <b className="mt-1 block text-[20px]">ভোরের শিশিরে শুরু</b>
                  </figcaption>
                </div>

                <div className="flex items-center justify-between px-2 pb-1 pt-3 text-[10px] text-[#8a7a6a]">
                  <span>খেজুর বাগান · ভোরবেলা</span>
                  <span className="font-display tracking-[1px]" style={{ color: RUST }}>
                    NOBANNO GUR
                  </span>
                </div>
              </figure>

              {/* stamp */}
              <div
                aria-hidden
                className="absolute -right-4 -top-5 z-10 grid h-[84px] w-[84px] rotate-[13deg] place-items-center rounded-full border-2 border-dashed bg-[#fef6e4] text-center shadow-[0_6px_16px_rgba(120,60,30,0.2)] max-md:-right-2 max-md:-top-3 max-md:h-[68px] max-md:w-[68px]"
                style={{ borderColor: RUST, color: RUST }}
              >
                <div>
                  <span className="block text-[17px] font-bold leading-none max-md:text-[14px]">১০০%</span>
                  <span className="mt-[3px] block text-[8px] font-bold tracking-wide">প্রাকৃতিক</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <NewsTicker />
    </>
  );
}
