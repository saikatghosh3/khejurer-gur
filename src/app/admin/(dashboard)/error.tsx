"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-[440px] rounded-2xl border border-[#e7ddc9] bg-white p-7 text-center shadow-[0_10px_30px_rgba(90,60,20,.06)]">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#fbeceb] text-[#a8301f]">
          <AlertTriangle size={22} />
        </div>
        <h2 className="mt-4 text-[18px] font-bold text-[#2b2015]">
          ডেটা লোড করা যায়নি
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8a7a62]">
          সার্ভারের সাথে সংযোগে সমস্যা হয়েছে। ইন্টারনেট বা ডেটাবেস সংযোগ
          যাচাই করে আবার চেষ্টা করুন।
        </p>
        <button
          onClick={reset}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-green-600"
        >
          <RefreshCw size={15} /> আবার চেষ্টা করুন
        </button>
      </div>
    </div>
  );
}
