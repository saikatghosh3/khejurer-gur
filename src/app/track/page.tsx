import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  PackageSearch,
  Phone,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import TrackForm from "@/components/tracking/TrackForm";
import { STORE_CONTACT, TRACKING_STEPS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "অর্ডার ট্র্যাক | খেজুরের গুড়",
  description:
    "ইনভয়েসে দেওয়া ট্র্যাকিং কোড দিয়ে আপনার নবান্ন গুড় অর্ডারের সর্বশেষ অবস্থা জানুন।",
};

export default function TrackPage() {
  return (
    <main className="relative overflow-hidden bg-[#faf3e6] pb-16">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#f3e2bf]/70 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 top-40 h-72 w-72 rounded-full bg-[#dfe9d6]/70 blur-3xl"
      />

      <div className="relative mx-auto w-[min(1000px,calc(100%-32px))] pt-8 max-md:w-[calc(100%-24px)] max-md:pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#7d6a5c] transition hover:text-green"
        >
          <ArrowLeft size={15} /> হোমে ফিরুন
        </Link>

        <div className="mt-5 grid items-start gap-7 lg:grid-cols-[1fr_420px]">
          {/* Left: intro + steps */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#f0e5cc] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-[#8a5a24]">
              <Compass size={13} /> অর্ডার ট্র্যাকিং
            </span>
            <h1 className="mt-4 font-display text-[34px] font-bold leading-[1.15] text-[#2b2015] max-md:text-[28px]">
              আপনার অর্ডার এখন <span className="text-green">কোথায়?</span>
            </h1>
            <p className="mt-3 max-w-[520px] text-[13.5px] leading-[1.9] text-[#6d5a4c]">
              অর্ডার করার পর যে ইনভয়েসটি পাবেন, তার উপরে একটি ট্র্যাকিং কোড
              থাকে। সেই কোডটি নিচে দিয়ে আপনি যেকোনো সময় আপনার অর্ডারের
              সর্বশেষ অবস্থা দেখতে পারবেন।
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {TRACKING_STEPS.map((step, index) => (
                <div
                  key={step.status}
                  className="rounded-2xl border border-[#e7ddc9] bg-white/80 p-4"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#eef4e8] font-display text-[12px] font-bold text-green">
                    {index + 1}
                  </span>
                  <h3 className="mt-2.5 text-[12.5px] font-bold text-[#3b2f22]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#8a7a62]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-[#e7ddc9] bg-white/70 p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#fdf3dd] text-[#91621a]">
                  <ReceiptText size={17} />
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-[#3b2f22]">
                    কোড কোথায় পাবো?
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#8a7a62]">
                    অর্ডার সম্পন্ন হওয়ার সাথে সাথে যে ইনভয়েস দেখানো হয়, সেখানেই
                    ট্র্যাকিং কোড থাকে।
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-[#e7ddc9] bg-white/70 p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e9f4e6] text-[#2f6b2f]">
                  <ShieldCheck size={17} />
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-[#3b2f22]">
                    নিরাপদ ও ব্যক্তিগত
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#8a7a62]">
                    আপনার ট্র্যাকিং কোডটি শুধু আপনার কাছে থাকে। এটি কারও সাথে
                    শেয়ার করবেন না।
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: form */}
          <div className="lg:sticky lg:top-6">
            <div className="mb-3 flex items-center gap-2 text-[#2b2015]">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-green text-white">
                <PackageSearch size={18} />
              </span>
              <div>
                <h2 className="text-[15px] font-bold leading-tight">
                  অর্ডার খুঁজুন
                </h2>
                <p className="text-[11px] text-[#8a7a62]">
                  ট্র্যাকিং কোড দিয়ে অবস্থা দেখুন
                </p>
              </div>
            </div>
            <TrackForm />

            <a
              href={STORE_CONTACT.phoneHref}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-[#e2d6c0] bg-white py-2.5 text-[12px] font-semibold text-[#6b5c45] transition hover:bg-[#f7f2e7]"
            >
              <Phone size={14} /> সহায়তা প্রয়োজন? {STORE_CONTACT.phone}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
