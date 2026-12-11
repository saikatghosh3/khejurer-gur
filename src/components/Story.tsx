import Image from "next/image";
import { orchardImage } from "@/data/products";
import newstickerImage from "@/picture/new-newsticker.png";
import Reveal from "./Reveal";

export default function Story() {
  return (
    <>
      <section className="section bg-[#f9f3e7]" id="story">
        <div className="shell grid grid-cols-[.85fr_1.15fr] items-center gap-[100px] max-md:grid-cols-1 max-md:gap-[35px]">
          <Reveal>
            <div className="kicker">আমাদের শিকড়ে ফিরে দেখা</div>
            <h2 className="my-[18px] text-[clamp(38px,4.5vw,58px)] leading-[1.2] tracking-[-1.5px] text-green max-md:text-[40px]">
              খেজুরের রস,
              <br />
              <em className="font-display font-medium tracking-[-1px] text-orange">একটি সুপরিচিত</em>
              <br />
              প্রাকৃতিক পানীয়
            </h2>
            <p className="max-w-[440px] text-[19px] leading-[1.8] text-[#4e5748] max-md:text-[17px]">
              একটি উপকরণ, শুধুই খেজুরের রস — প্রক্রিয়াভেদে তৈরি হয় ভিন্ন স্বাদের গুড়।
            </p>
            <p className="leading-[1.9] text-muted">
              প্রকৃতির নিজস্ব মিষ্টতা আর বাংলার ঐতিহ্যকে পৌঁছে দিতে আমরা যত্ন নিই প্রতিটি ধাপে।
            </p>
            <a href="#products" className="under-link mt-[18px]">
              আমাদের গুড়গুলো দেখুন ↗
            </a>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="relative h-[470px] overflow-hidden rounded-sm max-md:order-first max-md:h-[330px]">
              <Image
                src={orchardImage}
                alt="ভোরের খেজুর বাগান"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[45%] bg-gradient-to-b from-transparent to-[rgba(14,35,16,0.72)]" />
              <div className="absolute bottom-7 left-[30px] z-[2] flex flex-col gap-1.5 text-white">
                <span className="font-display text-[10px] tracking-[2px]">FROM OUR OWN ORCHARD</span>
                <b className="text-[22px]">ভোরের শিশিরে শুরু</b>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="news-ticker" aria-hidden="true">
        <div className="news-ticker__track">
          {[0, 1].map((copy) => (
            <Image
              key={copy}
              src={newstickerImage}
              alt=""
              width={1899}
              height={38}
              priority={copy === 0}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    </>
  );
}
