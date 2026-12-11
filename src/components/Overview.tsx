import Reveal from "./Reveal";

const items = [
  ["নলেন গুড়", "এই গুড়ের ঘ্রাণ সবচেয়ে বেশি", "◒"],
  ["ঝোলা গুড়", "পিঠা-পুলি ও ভাপা পিঠার স্বাদ বাড়ায় দ্বিগুণ", "◉"],
  ["পাটালি গুড়", "মুচমুচে ভাব আর খাঁটি মিষ্টি", "◌"],
  ["চকলেট গুড়", "ঐতিহ্যবাহী স্বাদে আধুনিকতার ছোঁয়া", "✳"],
  ["হাজারি গুড়", "৫০০ গ্রাম / ১ কেজি", "❋"],
  ["৪ কেজি কম্বো", "প্রতিটি গুড় ১ কেজি করে থাকবে", "✺"],
];

export default function Overview() {
  return (
    <section className="section bg-sand">
      <div className="shell">
        <Reveal>
          <div className="mx-auto mb-[52px] max-w-[680px] text-center max-md:mb-[35px]">
            <span className="kicker">এক নজরে আমাদের গুড়</span>
            <h2 className="my-[14px] text-[clamp(38px,4.5vw,58px)] leading-[1.2] tracking-[-1.5px] text-green max-md:text-[40px]">
              প্রতিটি স্বাদে <em className="font-display font-medium tracking-[-1px] text-orange">আলাদা গল্প</em>
            </h2>
          </div>
        </Reveal>
        <div className="grid grid-cols-3 border-l border-t border-[#e5dece] max-md:grid-cols-2">
          {items.map((x, i) => (
            <Reveal delay={i * 0.06} key={x[0]}>
              <div className="relative flex min-h-[145px] items-center gap-[18px] border-b border-r border-[#e5dece] p-[22px] max-md:min-h-[130px] max-md:gap-2 max-md:p-[15px_10px]">
                <span className="w-[45px] text-center text-[34px] text-[#b77b3e] max-md:w-[30px] max-md:text-[26px]">
                  {x[2]}
                </span>
                <div>
                  <h3 className="mb-[5px] text-[19px] text-green max-md:text-base">{x[0]}</h3>
                  <p className="text-xs leading-[1.6] text-[#858579] max-md:text-[10px]">{x[1]}</p>
                </div>
                <span className="absolute right-[14px] top-3 font-display text-[11px] text-[#c2b79f]">০{i + 1}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
