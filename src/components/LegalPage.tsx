import Link from "next/link";
import { ArrowUpRight, MessageCircle, Phone, RotateCcw, ScrollText, ShieldCheck } from "lucide-react";
import Footer from "./Footer";

export type LegalSection = {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

const RUST = "#a63f27";
const INK = "#5a1a10";

/* signature snowflake band pattern (same family as footer / decision) */
const flake = (x: number, y: number) =>
  [0, 45, 90, 135]
    .map(
      (r) =>
        `<line x1='${x}' y1='${y - 7}' x2='${x}' y2='${y + 7}' transform='rotate(${r} ${x} ${y})' stroke='white' stroke-opacity='.15' stroke-width='1.7' stroke-linecap='round'/>`,
    )
    .join("");
const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'>${flake(16, 17)}${flake(38, 39)}<circle cx='38' cy='17' r='1' fill='white' fill-opacity='.15'/><circle cx='16' cy='39' r='1' fill='white' fill-opacity='.15'/></svg>`,
)}")`;

const dots = {
  backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,.16) 1px, transparent 1.5px)",
  backgroundSize: "22px 22px",
};

const bn = (n: number) => String(n).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const LEGAL_LINKS = [
  { key: "privacy", label: "প্রাইভেসি পলিসি", href: "/privacy-policy", icon: ShieldCheck, desc: "আপনার তথ্য কীভাবে সুরক্ষিত রাখি" },
  { key: "return", label: "রিটার্ন পলিসি", href: "/return-policy", icon: RotateCcw, desc: "পণ্য ফেরত ও রিফান্ডের নিয়ম" },
  { key: "terms", label: "শর্তাবলি", href: "/terms", icon: ScrollText, desc: "অর্ডার ও সেবার সাধারণ শর্ত" },
] as const;

export default function LegalPage({
  title,
  subtitle,
  updated,
  sections,
  current,
}: {
  title: string;
  subtitle: string;
  updated: string;
  sections: LegalSection[];
  current: "privacy" | "return" | "terms";
}) {
  const others = LEGAL_LINKS.filter((l) => l.key !== current);

  return (
    <div className="flex min-h-screen flex-col bg-[#faf3e6]">
      {/* rust hero */}
      <section
        className="relative overflow-hidden px-4 pb-16 pt-10 text-center text-white"
        style={{ backgroundColor: RUST, backgroundImage: PATTERN }}
      >
        <div className="mx-auto max-w-[720px]">
          <nav className="flex justify-center gap-2 text-[11px] text-[#f3d9cf]" aria-label="breadcrumb">
            <Link href="/" className="hover:underline">
              হোম
            </Link>
            <span aria-hidden>/</span>
            <span>{title}</span>
          </nav>
          <h1 className="section-title mt-3">{title}</h1>
          <p className="mx-auto mt-3 max-w-[520px] text-[13px] leading-[1.8] text-[#f3d9cf]">{subtitle}</p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] text-[#fef6e4]">
            সর্বশেষ হালনাগাদ · {updated}
          </span>
        </div>
      </section>

      {/* content */}
      <main className="flex-1 px-3">
        <div className="mx-auto -mt-8 max-w-[1080px] pb-16">
          <div className="grid gap-6 lg:grid-cols-[250px_1fr] lg:items-start">
            {/* TOC + help */}
            <aside className="lg:sticky lg:top-24">
              <div className="rounded-[10px] bg-[#fef6e4] p-5 shadow-[0_10px_30px_rgba(90,40,20,0.10)] ring-1 ring-[#e6d4b8]">
                <h2 className="text-[13px] font-bold" style={{ color: INK }}>
                  সূচিপত্র
                </h2>
                <nav className="mt-3 flex flex-col gap-1">
                  {sections.map((s, i) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="rounded-[6px] px-2 py-[7px] text-[12px] leading-snug text-[#6d5a4c] transition hover:bg-[#f3e6d0] hover:text-[#5a1a10]"
                    >
                      <span className="mr-1 font-semibold" style={{ color: RUST }}>
                        {bn(i + 1)}.
                      </span>
                      {s.heading}
                    </a>
                  ))}
                </nav>
              </div>

              <div
                className="mt-4 overflow-hidden rounded-[10px] p-5 text-white"
                style={{ backgroundColor: RUST, ...dots }}
              >
                <h3 className="text-[14px] font-bold">কোনো প্রশ্ন আছে?</h3>
                <p className="mt-1 text-[11px] leading-[1.7] text-[#f3d9cf]">
                  আমাদের টিম আপনাকে সাহায্য করতে প্রস্তুত।
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <a
                    href="tel:09612345678"
                    className="flex items-center gap-2 rounded-[6px] bg-white/15 px-3 py-2 text-[12px] font-semibold transition hover:bg-white/25"
                  >
                    <Phone size={14} /> 09612345678
                  </a>
                  <a
                    href="https://wa.me/8801712345678"
                    className="flex items-center gap-2 rounded-[6px] bg-white/15 px-3 py-2 text-[12px] font-semibold transition hover:bg-white/25"
                  >
                    <MessageCircle size={14} /> হোয়াটসঅ্যাপে লিখুন
                  </a>
                </div>
              </div>
            </aside>

            {/* article */}
            <article className="rounded-[10px] bg-[#fffaf0] p-6 shadow-[0_14px_40px_rgba(90,40,20,0.12)] ring-1 ring-[#e6d4b8] sm:p-8">
              <div className="flex flex-col gap-7">
                {sections.map((s, i) => (
                  <section key={s.id} id={s.id} className="scroll-mt-24">
                    <div className="flex items-start gap-3">
                      <span
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white"
                        style={{ backgroundColor: RUST }}
                      >
                        {bn(i + 1)}
                      </span>
                      <h2 className="mt-[3px] text-[16px] font-bold leading-snug" style={{ color: INK }}>
                        {s.heading}
                      </h2>
                    </div>

                    <div className="mt-2 space-y-2 pl-10 text-[13px] leading-[1.9] text-[#5a463a] max-sm:pl-0 max-sm:pt-1">
                      {s.paragraphs?.map((p, j) => (
                        <p key={j}>{p}</p>
                      ))}
                      {s.bullets && (
                        <ul className="list-disc space-y-1 pl-5 marker:text-[#a63f27]">
                          {s.bullets.map((b, j) => (
                            <li key={j}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {i < sections.length - 1 && (
                      <div className="mt-6 border-t border-dashed" style={{ borderColor: "#e6d4b8" }} />
                    )}
                  </section>
                ))}
              </div>
            </article>
          </div>

          {/* other policies */}
          <div className="mt-10">
            <h2 className="mb-3 text-[14px] font-bold" style={{ color: INK }}>
              আরও পড়ুন
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {others.map((o) => {
                const Icon = o.icon;
                return (
                  <Link
                    key={o.key}
                    href={o.href}
                    className="group flex items-center gap-3 rounded-[10px] bg-[#fef6e4] p-4 ring-1 ring-[#e6d4b8] transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(90,40,20,0.12)]"
                  >
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white"
                      style={{ backgroundColor: RUST }}
                    >
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-bold" style={{ color: INK }}>
                        {o.label}
                      </span>
                      <span className="block text-[11px] text-[#8a7a6a]">{o.desc}</span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="shrink-0 transition group-hover:translate-x-0.5"
                      style={{ color: RUST }}
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
