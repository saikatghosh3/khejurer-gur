import Image from "next/image";
import Reveal from "./Reveal";
import { orchardImage, products } from "@/data/products";

// Swap the `img` values for the exact photos you want in each medal.
const stats = [
  { big: "৮০০+", name: "খেজুরগাছ", note: "নিজেদের বাগান", img: orchardImage },
  { big: "৭০+", name: "গাছি", note: "টাটকা রস সংগ্রহ", img: products[3].image },
  { big: "অভিজ্ঞ", name: "কারিগর", note: "মানসম্মত উপায়ে উৎপাদন", img: products[2].image },
  { big: "৮+", name: "প্রকারের গুড়", note: "উপকরণ শুধুই খেজুরের রস", img: products[0].image },
];

// Scalloped rosette geometry (computed once, rounded so server/client markup match)
const BUMPS = 28;
const bumpPoints = Array.from({ length: BUMPS }, (_, i) => {
  const a = (i / BUMPS) * Math.PI * 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return {
    bx: (60 + 54.5 * c).toFixed(2),
    by: (60 + 54.5 * s).toFixed(2),
    dx: (60 + 50 * c).toFixed(2),
    dy: (60 + 50 * s).toFixed(2),
  };
});

export default function Quality() {
  return (
    <section className="bg-[#f9f3e6] px-4 py-[70px] max-md:py-[50px]" id="quality">
      <Reveal>
        <div className="mx-auto mb-[34px] max-w-[680px] text-center">
          <h2 className="text-[clamp(30px,4vw,42px)] font-bold leading-[1.2] text-[#a8301f]">মানের সাথে আপস নয়</h2>
          <p className="mt-3 text-[14px] font-semibold leading-[1.7] text-[#8a2a12] max-md:text-[13px]">
            আমরা আমাদের কাজে, মানে এবং নামের সাথে মিল রেখে চলে এসেছি এতদূর।
          </p>
        </div>
      </Reveal>

      <div className="relative mx-auto max-w-[620px] pb-[56px] pt-[34px]">
        {/* centre line + flower ornament */}
        <span className="absolute bottom-[30px] left-1/2 top-0 w-px -translate-x-1/2 bg-[#a9604d]" aria-hidden="true" />
        <Flower />

        <div className="flex flex-col gap-[58px] max-sm:gap-9">
          {stats.map((s, i) => {
            const imageLeft = i % 2 === 0;
            const medal = (
              <Medal src={s.img} alt={`${s.big} ${s.name}`} reverse={i % 2 === 1} />
            );
            const text = (
              <div className={`min-w-0 ${imageLeft ? "pl-8 text-left max-sm:pl-[18px]" : "pr-8 text-right max-sm:pr-[18px]"}`}>
                <h3 className="text-[26px] font-bold leading-[1.25] text-[#b23a22] max-sm:text-[20px]">
                  {s.big} {s.name}
                </h3>
                <p className="mt-1 text-[14px] font-medium leading-[1.5] text-[#4a2a1c] max-sm:text-[12px]">{s.note}</p>
              </div>
            );
            return (
              <Reveal delay={i * 0.08} key={s.name}>
                <div className="grid grid-cols-2 items-center">
                  {imageLeft ? (
                    <>
                      <div className="justify-self-start">{medal}</div>
                      {text}
                    </>
                  ) : (
                    <>
                      {text}
                      <div className="justify-self-end">{medal}</div>
                    </>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Medal({ src, alt, reverse }: { src: (typeof stats)[number]["img"]; alt: string; reverse?: boolean }) {
  return (
    <div className="relative h-[150px] w-[150px] max-sm:h-[96px] max-sm:w-[96px]">
      {/* rotating scalloped border */}
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full animate-[spin_26s_linear_infinite] motion-reduce:animate-none ${
          reverse ? "[animation-direction:reverse]" : ""
        }`}
      >
        <g fill="#b23a22">
          <circle cx="60" cy="60" r="54.5" />
          {bumpPoints.map((p, i) => (
            <circle key={i} cx={p.bx} cy={p.by} r="3.3" />
          ))}
        </g>
        <g fill="#f3d6c6">
          {bumpPoints.map((p, i) => (
            <circle key={i} cx={p.dx} cy={p.dy} r="1.3" />
          ))}
        </g>
        <circle cx="60" cy="60" r="45" fill="#fbf3e4" />
      </svg>
      {/* photo stays still */}
      <div className="absolute inset-[14.2%] overflow-hidden rounded-full">
        <Image src={src} alt={alt} fill sizes="150px" className="object-cover" />
      </div>
    </div>
  );
}

function Flower() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="absolute bottom-0 left-1/2 h-[34px] w-[34px] -translate-x-1/2"
      fill="#b23a22"
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="16" cy="7.5" rx="3.6" ry="6.5" transform={`rotate(${i * 45} 16 16)`} />
      ))}
      <circle cx="16" cy="16" r="3.2" fill="#f9f3e6" />
    </svg>
  );
}
