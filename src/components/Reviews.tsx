import Image from "next/image";
import Reveal from "./Reveal";
import { reviewImage } from "@/data/products";

export default function Reviews() {
  return (
    <section className="section bg-sand" id="reviews">
      <div className="shell grid grid-cols-[.8fr_1.2fr] items-center gap-[80px] max-lg:gap-10 max-md:grid-cols-1 max-md:gap-[25px]">
        <Reveal>
          <div>
            <span className="kicker">সম্মানিত গ্রাহকদের</span>
            <h2 className="my-[15px] text-[clamp(38px,4.5vw,58px)] leading-[1.2] tracking-[-1.5px] text-green max-md:text-[40px]">
              মূল্যবান কিছু <em className="font-display font-medium tracking-[-1px] text-orange">মন্তব্য</em>
              <br />
              আমাদের গুড়ের
            </h2>
            <div className="my-[25px] text-[22px] tracking-[5px] text-[#c48b2e]">★★★★★</div>
            <p className="leading-[1.9] text-muted">
              আপনাদের ভালোবাসা ও আস্থাই আমাদের এগিয়ে যাওয়ার অনুপ্রেরণা।
            </p>
            <a href="#order" className="under-link">
              আপনিও অর্ডার করুন ↗
            </a>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <div className="relative h-[460px] bg-white p-2 shadow-[0_15px_50px_#433b2512] max-md:h-[350px]">
            <Image
              src={reviewImage}
              alt="গ্রাহকের মতামত"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
