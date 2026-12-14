import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  PackageCheck,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import LoginForm from "@/components/admin/LoginForm";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "লগইন" };
export const dynamic = "force-dynamic";

function LeafMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full border-2 border-[#d9b66e] bg-[#f0d28d] text-green outline outline-1 outline-offset-2 outline-[#f0d28d] ${className}`}
    >
      <svg viewBox="0 0 48 48" className="h-6 w-6" aria-hidden="true">
        <path
          d="M11 36C11 22 22 11 38 11c0 16-11 27-27 25z"
          fill="currentColor"
        />
        <path
          d="M17 30Q27 26 34 17"
          fill="none"
          stroke="#f0d28d"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

const features = [
  { icon: PackageCheck, text: "প্রোডাক্ট, স্টক ও দাম এক জায়গা থেকে" },
  { icon: TrendingUp, text: "বিক্রয় ও অর্ডারের লাইভ হিসাব" },
  { icon: ShieldCheck, text: "নিরাপদ অ্যাডমিন অ্যাক্সেস" },
];

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getSession();
  if (session) redirect("/admin");

  const { next } = await searchParams;
  const safeNext =
    next && next.startsWith("/admin") && !next.startsWith("/admin/login")
      ? next
      : "/admin";

  return (
    <div className="min-h-screen bg-[#f6f1e6] lg:grid lg:grid-cols-[1.02fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-green px-12 py-14 text-cream lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full border border-[#f3d38c]/15"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full border border-[#f3d38c]/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(243,211,140,.16),transparent_55%)]"
        />
        <svg
          aria-hidden
          viewBox="0 0 200 200"
          className="pointer-events-none absolute -bottom-10 left-1/3 w-[300px] text-[#f3d38c]/10"
        >
          <path
            d="M40 160C40 80 100 20 180 20c0 80-60 140-140 140z"
            fill="currentColor"
          />
        </svg>

        <div className="relative flex items-center gap-3">
          <LeafMark />
          <div className="leading-none">
            <p className="text-[20px] font-bold text-white">নবান্ন গুড়</p>
            <small className="mt-1.5 block font-display text-[9px] font-semibold tracking-[3px] text-[#e3c68a]">
              ADMIN PANEL
            </small>
          </div>
        </div>

        <div className="relative max-w-[430px]">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#f3d38c]/30 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#f3d38c]">
            <BadgeCheck size={14} /> ব্যবসা পরিচালনার ড্যাশবোর্ড
          </p>
          <h1 className="mt-6 text-[38px] font-bold leading-[1.18] text-white xl:text-[44px]">
            আপনার গুড়ের
            <br />
            <span className="text-[#f3d38c]">ব্যবসা, এক জায়গায়।</span>
          </h1>
          <p className="mt-4 max-w-[360px] text-[14px] leading-[1.8] text-[#d7e3cf]">
            অর্ডার, প্রোডাক্ট ও গ্রাহকের সব তথ্য একসাথে দেখুন — সহজ, দ্রুত ও
            নিরাপদে।
          </p>

          <ul className="mt-8 space-y-3.5">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[13.5px] text-[#eef4e8]">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f3d38c]/15 text-[#f3d38c]">
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[11px] text-[#b9cdb1]">
          © {new Date().getFullYear()} নবান্ন গুড় · সর্বস্বত্ব সংরক্ষিত
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen items-center justify-center px-5 py-10 lg:min-h-0">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5">
              <LeafMark className="h-[38px] w-[38px]" />
              <div className="leading-none">
                <p className="text-[17px] font-bold text-green">নবান্ন গুড়</p>
                <small className="mt-1 block font-display text-[8px] font-semibold tracking-[2.5px] text-[#9b6c36]">
                  ADMIN PANEL
                </small>
              </div>
            </div>
            <Link
              href="/"
              className="flex items-center gap-1 text-[12px] font-medium text-[#8a7250] hover:text-green"
            >
              <ArrowLeft size={14} /> সাইটে
            </Link>
          </div>

          <div className="rounded-2xl border border-[#e7ddc9] bg-white/85 p-7 shadow-[0_24px_60px_rgba(90,60,20,.10)] backdrop-blur sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1e9d8] px-3 py-1 text-[10.5px] font-semibold tracking-wide text-[#8a5a24]">
              <ShieldCheck size={13} /> অ্যাডমিন অ্যাক্সেস
            </span>
            <h2 className="mt-4 text-[26px] font-bold leading-tight text-[#2b2015]">
              লগইন করুন
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#7d7364]">
              প্যানেল ব্যবহার করতে আপনার অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিন।
            </p>

            <LoginForm next={safeNext} />
          </div>

          <div className="mt-6 flex items-center justify-between text-[11.5px] text-[#9a8b74]">
            <span>শুধুমাত্র অনুমোদিত ব্যক্তির জন্য</span>
            <Link
              href="/"
              className="hidden items-center gap-1 font-medium hover:text-green lg:flex"
            >
              <ArrowLeft size={13} /> ওয়েবসাইটে ফিরুন
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
