import { Droplet, ChefHat, Heart, Star, Sparkle, Leaf } from "lucide-react";
import type { ReactNode } from "react";
import Reveal from "./Reveal";

/* ═════════════ সব টেক্সট / ছবি এখান থেকে বদলান ═════════════ */
const content = {
  title: "সিদ্ধান্ত আপনার",
  description:
    "আমাদের গুড় উৎপাদন বা প্রক্রিয়াকরণের ধারা স্বচ্ছ ও উন্মুক্ত। সিদ্ধান্ত আপনার, সস্তায় হাইড্রোজ + রঙ + পানি খাবেন নাকি ন্যায্য দামে আসল খেজুরের গুড় কিনে খাবেন।",
  brand: "ফ্রেশ ফুড",
  brandSub: "খেজুর মিঠাই",
  listTitle: "এক নজরে আমাদের গুড়",
  thanks: "অনেক ধন্যবাদ",
  tagline: "মানের সাথে আপস নয়",
  stamp: { top: "ফ্রেশ", bottom: "ফুড" },
  /* আসল ছবি থাকলে path দিন (যেমন "/food-row.png"); ফাঁকা রাখলে SVG আঁকা ছবি দেখাবে */
  foodImage: "",
  stampImage: "",
};

const items: { icon: ReactNode; name: string; desc: string }[] = [
  { icon: <Droplet />, name: "নলেন গুড়", desc: "এই গুড়ের ঘ্রাণ সবচেয়ে বেশি" },
  { icon: <ChefHat />, name: "ঝোলা গুড়", desc: "পিঠা-পুলি ও ভাপা পিঠার স্বাদ বাড়ায় দ্বিগুণ" },
  { icon: <Heart />, name: "পাটালি গুড়", desc: "মুচমুচে ভাব আর খাঁটি মিষ্টি" },
  { icon: <Star />, name: "চকলেট গুড়", desc: "ঐতিহ্যবাহী স্বাদে আধুনিকতার ছোঁয়া" },
  { icon: <Sparkle />, name: "হাজারি গুড়", desc: "৫০০ গ্রাম / ১ কেজি" },
  { icon: <Leaf />, name: "৪ কেজি কম্বো", desc: "প্রতিটি গুড় 1KG করে থাকবে" },
];
/* ═══════════════════════════════════════════════════════════ */

const BAND = "#a63d24";
const DARK = "#7a2412";
const PINK = "#d6a59a";
const SHEET = "#fbf5ea";
const LAVENDER = "#ece6f6";
const DASH = "#c98f82";

/* ব্যান্ডের স্নোফ্লেক প্যাটার্ন: ৪৪×৪৪ টাইল, ২টি ফ্লেক + ২টি বিন্দু */
const flake = (x: number, y: number) =>
  [0, 45, 90, 135]
    .map(
      (r) =>
        `<line x1='${x}' y1='${y - 7}' x2='${x}' y2='${y + 7}' transform='rotate(${r} ${x} ${y})' stroke='white' stroke-opacity='.17' stroke-width='1.7' stroke-linecap='round'/>`,
    )
    .join("");
const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'>${flake(16, 17)}${flake(38, 39)}<circle cx='38' cy='17' r='1' fill='white' fill-opacity='.17'/><circle cx='16' cy='39' r='1' fill='white' fill-opacity='.17'/></svg>`,
)}")`;

/* ── তিনটি খাবারের স্কেচ-ধাঁচের ছবি ── */
function FoodRow() {
  if (content.foodImage)
    return <img src={content.foodImage} alt="" className="mx-auto h-[56px] w-auto" />;
  const line = "#b86b5f";
  return (
    <svg viewBox="0 0 180 58" className="mx-auto h-[54px] w-[168px]" fill="none" aria-hidden>
      <defs>
        <linearGradient id="dc-bowl" x1="0" x2="1">
          <stop offset="0" stopColor="#f3d9d1" />
          <stop offset=".5" stopColor="#fff7f3" />
          <stop offset="1" stopColor="#ecc9bf" />
        </linearGradient>
        <linearGradient id="dc-leaf" x1="0" x2="1">
          <stop offset="0" stopColor="#f6e2dc" />
          <stop offset="1" stopColor="#efd0c7" />
        </linearGradient>
      </defs>

      {/* বাটি + চামচ */}
      <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.1" stroke={line}>
        <path d="M9 25C9 42 21 53 34 53S59 42 59 25Z" fill="url(#dc-bowl)" />
        <ellipse cx="34" cy="53" rx="9" ry="2.2" fill="#ecc9bf" />
        <path d="M14 33c8 4 22 4 40 0M17 40c8 3 18 3 34 0" strokeWidth=".5" opacity=".6" />
        <ellipse cx="34" cy="25" rx="25" ry="7.5" fill="#f9ece6" />
        <ellipse cx="34" cy="26" rx="21" ry="5.6" fill="#6a1c12" stroke="none" />
        <ellipse cx="29" cy="25" rx="9" ry="2" fill="#a24a38" stroke="none" opacity=".7" />
        <path d="M52 28q2.5 7 .5 12" stroke="#6a1c12" strokeWidth="2.6" />
        <path d="M37 27 58 5" strokeWidth="1.6" stroke="#b0594d" />
        <ellipse cx="60" cy="3.6" rx="5" ry="2.8" transform="rotate(-42 60 3.6)" fill="#f2d6cd" />
      </g>

      {/* পিঠা + পাতা + ধোঁয়া */}
      <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" stroke={line}>
        <path d="M70 42C80 33 100 29 125 31 117 45 100 54 84 52 77 51 72 47 70 42Z" fill="url(#dc-leaf)" strokeOpacity=".7" />
        <path d="M76 43C92 40 108 38 120 33M90 41l-5 8M101 39l-3 11M111 36l1 8" strokeWidth=".5" opacity=".6" />
        <path d="M82 33v8c0 4.5 7 8 17 8s17-3.5 17-8v-8" fill="#f4e3dd" />
        <ellipse cx="99" cy="33" rx="17" ry="7.5" fill="#fffdfb" />
        <g fill="#d9b8af" stroke="none">
          <circle cx="92" cy="31" r=".5" />
          <circle cx="99" cy="35" r=".5" />
          <circle cx="106" cy="31" r=".5" />
          <circle cx="96" cy="29" r=".5" />
          <circle cx="104" cy="35" r=".5" />
        </g>
        <path d="M92 22c-4-4 4-6 0-11 2-3 0-4 1-6M99 22c-4-4 4-6 0-11M106 22c-3-3 3-5 0-9" stroke="#d3a79d" strokeWidth="1" />
      </g>

      {/* গুড়ের টুকরো + পাতা */}
      <g strokeLinecap="round" strokeLinejoin="round" strokeWidth=".9" stroke="#8d3d22">
        <path d="M132 44C140 36 160 34 179 36 173 49 156 55 144 53 138 52 134 48 132 44Z" fill="url(#dc-leaf)" stroke={line} strokeOpacity=".7" />
        {/* উপরের */}
        <path d="M148 14 157 9l9 3-9 5Z" fill="#eab08a" />
        <path d="M148 14l9 3v10l-9-4Z" fill="#d98558" />
        <path d="M157 17l9-5v10l-9 5Z" fill="#c46a40" />
        {/* নিচের বাঁ */}
        <path d="M138 28l8-4 9 3-8 5Z" fill="#eab08a" />
        <path d="M138 28l9 4v10l-9-4Z" fill="#d98558" />
        <path d="M147 32l8-5v10l-8 5Z" fill="#c46a40" />
        {/* নিচের ডান */}
        <path d="M159 28l8-4 9 3-8 5Z" fill="#eab08a" />
        <path d="M159 28l9 4v10l-9-4Z" fill="#d98558" />
        <path d="M168 32l8-5v10l-8 5Z" fill="#c46a40" />
        <g fill="#fff" stroke="none" opacity=".7">
          <circle cx="156" cy="12" r=".6" />
          <circle cx="150" cy="18" r=".5" />
          <circle cx="142" cy="31" r=".5" />
          <circle cx="163" cy="31" r=".6" />
          <circle cx="171" cy="30" r=".5" />
        </g>
      </g>
    </svg>
  );
}

/* ── স্ট্যাম্পের ভিতরের নীল স্কেচ ── */
function StampArt() {
  if (content.stampImage) return <img src={content.stampImage} alt="" className="h-[26px] w-auto" />;
  const b = "#2c4a9e";
  return (
    <svg viewBox="0 0 36 28" className="h-[26px] w-[34px]" fill="none" stroke={b} strokeWidth=".7" strokeLinecap="round" aria-hidden>
      {/* ডাল */}
      <path d="M3 22c6-2 12-3 20-2s8 0 11-2" strokeWidth=".8" />
      {/* পাখি */}
      <path d="M6 13c1-3 5-5 9-4 2-2 5-2 6 0l2 1-2 1c0 4-3 7-8 7-4 0-6-2-7-5Z" fill={b} fillOpacity=".85" />
      <path d="M23 10l3 .5M9 15c3 1 6 0 8-2M6 13 2 12l3 3" strokeWidth=".6" />
      <circle cx="19" cy="9.8" r=".5" fill="#fdf8ec" stroke="none" />
      {/* পাতা ও ফুল */}
      <ellipse cx="12" cy="23" rx="4" ry="1.8" transform="rotate(-25 12 23)" fill={b} fillOpacity=".7" />
      <ellipse cx="20" cy="24" rx="4" ry="1.6" transform="rotate(20 20 24)" fill={b} fillOpacity=".55" />
      <circle cx="28" cy="14" r="3.2" fill={b} fillOpacity=".15" />
      <circle cx="28" cy="14" r="1.3" />
      <circle cx="31" cy="20" r="2.6" fill={b} fillOpacity=".18" />
      <path d="M27 8c1-2 3-2 4-4M32 12c1-1 2-1 3-3M26 17c-1 2-2 3-4 4" strokeWidth=".6" />
    </svg>
  );
}

/* ── পোস্টেজ স্ট্যাম্পের দাঁতওয়ালা সাদা ধার ── */
function StampFrame() {
  const W = 68;
  const H = 80;
  const step = 5.6;
  const dots: ReactNode[] = [];
  for (let x = step / 2; x < W; x += step) {
    dots.push(<circle key={`t${x}`} cx={x} cy={0} r={2} />, <circle key={`b${x}`} cx={x} cy={H} r={2} />);
  }
  for (let y = step / 2; y < H; y += step) {
    dots.push(<circle key={`l${y}`} cx={0} cy={y} r={2} />, <circle key={`r${y}`} cx={W} cy={y} r={2} />);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <mask id="dc-stamp-mask">
          <rect width={W} height={H} fill="white" />
          <g fill="black">{dots}</g>
        </mask>
      </defs>
      <rect width={W} height={H} fill="#ffffff" mask="url(#dc-stamp-mask)" />
      <rect x="5" y="5" width={W - 10} height={H - 10} fill="#fdf8ec" />
    </svg>
  );
}

export default function Overview() {
  return (
    <section className="overflow-hidden bg-[#f8f2e7]">
      {/* ── হেডিং ── */}
      <div className="shell">
        <Reveal>
          <div className="mx-auto max-w-[600px] px-5 pb-[34px] pt-[52px] text-center md:pt-[76px]">
            <h2 className="section-title" style={{ color: DARK }}>
              {content.title}
            </h2>
            <p className="section-desc mx-auto mt-3 max-w-[520px]" style={{ color: "#26304f" }}>
              {content.description}
            </p>
          </div>
        </Reveal>
      </div>

      {/* ── লাল ব্যান্ড + কার্ড ── */}
      <div className="relative px-6 pb-[52px] pt-[19px] md:pb-[80px]">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[391px]"
          style={{ backgroundColor: BAND, backgroundImage: PATTERN }}
        />

        <Reveal>
          <div className="relative z-10 mx-auto w-full max-w-[296px]">
            {/* গোলাপি বোর্ড (একটু ঘোরানো) */}
            <div
              aria-hidden
              className="absolute -inset-x-[14px] bottom-[-4px] top-0 rotate-[1.7deg] rounded-[16px]"
              style={{ backgroundColor: PINK }}
            />

            {/* সাদা-ক্রিম শিট */}
            <div className="relative mt-6 origin-top -skew-x-[1deg] px-[21px] pb-[34px] pt-[26px]" style={{ backgroundColor: SHEET }}>
              {/* দুই পাশের গোল খাঁজ */}
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-[9px]"
                style={{
                  backgroundImage: `radial-gradient(circle at 0 50%, ${PINK} 8.5px, transparent 9px)`,
                  backgroundSize: "9px 24px",
                }}
              />
              <span
                aria-hidden
                className="absolute inset-y-0 right-0 w-[9px]"
                style={{
                  backgroundImage: `radial-gradient(circle at 100% 50%, ${PINK} 8.5px, transparent 9px)`,
                  backgroundSize: "9px 24px",
                }}
              />

              {/* ব্র্যান্ড */}
              <div className="text-center">
                <div className="font-display text-[23px] font-bold leading-[1.25]" style={{ color: DARK }}>
                  {content.brand}
                </div>
                <div className="mt-[2px] text-[8.5px] font-medium" style={{ color: DARK }}>
                  {content.brandSub}
                </div>
              </div>
              <div className="mx-[2px] mt-[13px] border-t border-dashed" style={{ borderColor: DASH }} />

              {/* ছবি + লিস্ট টাইটেল */}
              <div className="mt-[10px]">
                <FoodRow />
              </div>
              <h3 className="mt-[2px] text-center font-display text-[25px] font-semibold leading-[1.3]" style={{ color: BAND }}>
                {content.listTitle}
              </h3>

              {/* লিস্ট */}
              <div className="relative mx-[2px] mt-[24px]">
                <span
                  aria-hidden
                  className="absolute -left-[8px] -top-[14px] h-[228px] w-[263px] max-[360px]:w-[245px]"
                  style={{
                    backgroundColor: LAVENDER,
                    borderRadius: "52% 48% 50% 50% / 46% 50% 50% 54%",
                  }}
                />
                <ul className="relative flex flex-col gap-[7px] pr-[6px]">
                  {items.map((it) => (
                    <li key={it.name} className="flex items-center gap-[6px]">
                      <span
                        className="grid h-[28px] w-[28px] shrink-0 place-items-center rounded-[8px] bg-white shadow-[0_1px_5px_rgba(80,40,30,.14)] [&_svg]:h-[15px] [&_svg]:w-[15px] [&_svg]:stroke-[1.6]"
                        style={{ color: DARK }}
                      >
                        {it.icon}
                      </span>
                      <div className="flex min-w-0 flex-1 items-start gap-[6px]">
                        <span className="shrink-0 text-[12px] font-bold leading-[14px]" style={{ color: DARK }}>
                          {it.name}
                        </span>
                        <span
                          aria-hidden
                          className="mt-[11px] min-w-[6px] flex-1 border-b border-dotted"
                          style={{ borderColor: "#a99ab8" }}
                        />
                        <span
                          className="max-w-[92px] shrink-0 text-right text-[9.5px] font-medium leading-[14px]"
                          style={{ color: DARK }}
                        >
                          {it.desc}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ধন্যবাদ */}
              <div className="mx-[2px] mt-[30px] border-y border-dashed py-[12px]" style={{ borderColor: DASH }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[22px] font-bold leading-[1.3]" style={{ color: DARK }}>
                    {content.thanks}
                  </span>
                  <span className="text-[8px] font-bold" style={{ color: DARK }}>
                    {content.tagline}
                  </span>
                </div>
              </div>
            </div>

            {/* পোস্টেজ স্ট্যাম্প */}
            <div
              aria-hidden
              className="absolute -bottom-[52px] -right-[14px] h-[80px] w-[68px] rotate-[8deg] drop-shadow-[0_1px_3px_rgba(90,50,30,.22)]"
            >
              <StampFrame />
              <div className="relative flex h-full flex-col items-center justify-between px-1 pb-[11px] pt-[13px]">
                <span className="text-[6px] font-medium leading-none" style={{ color: BAND }}>
                  {content.stamp.top}
                </span>
                <StampArt />
                <span className="text-[8px] font-bold leading-none" style={{ color: BAND }}>
                  {content.stamp.bottom}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}