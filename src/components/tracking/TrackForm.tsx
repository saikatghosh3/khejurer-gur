"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Search } from "lucide-react";

const fieldClass =
  "w-full rounded-xl border border-[#e5d9c5] bg-white px-3.5 py-3 text-[13px] text-[#333] outline-none placeholder:text-[#aaa398] focus:border-green focus:ring-4 focus:ring-green/10";

export default function TrackForm({ initialCode = "" }: { initialCode?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setError("ট্র্যাকিং কোড অথবা ইনভয়েস নম্বর লিখুন।");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, phone: phone.trim() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || "অর্ডার খুঁজে পাওয়া যায়নি।");
      }
      router.push(`/track/${data.trackingCode}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "অর্ডার খুঁজে পাওয়া যায়নি।",
      );
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-[20px] border border-[#e7ddc9] bg-white p-6 shadow-[0_20px_50px_rgba(90,60,20,.1)] max-md:p-5"
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#4a2a1c]">
          <span>
            ট্র্যাকিং কোড <span className="text-[#a8301f]">*</span>
          </span>
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b3a58f]"
            />
            <input
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="যেমন: FF7K9QX2M"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              className={`${fieldClass} pl-10 font-display tracking-[1.5px]`}
            />
          </div>
          <small className="text-[10.5px] font-normal leading-relaxed text-[#8f8a80]">
            ইনভয়েসের উপরে লেখা ট্র্যাকিং কোডটি দিন।
          </small>
        </label>

        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-[#4a2a1c]">
          <span>
            মোবাইল নাম্বার{" "}
            <span className="text-[10.5px] font-normal text-[#8f8a80]">
              (ইনভয়েস নম্বর দিয়ে খুঁজলে প্রয়োজন)
            </span>
          </span>
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            inputMode="numeric"
            placeholder="01XXXXXXXXX"
            autoComplete="tel"
            className={fieldClass}
          />
        </label>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#f0cfc8] bg-[#fbeceb] px-3 py-2.5 text-[12px] leading-relaxed text-[#a8301f]"
          >
            <AlertCircle size={15} className="mt-[1px] shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex h-[50px] items-center justify-center gap-2 rounded-full bg-green px-5 text-[13px] font-bold text-white shadow-[0_12px_26px_rgba(23,76,39,.22)] transition hover:-translate-y-0.5 hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {loading ? (
            <>
              অর্ডার খোঁজা হচ্ছে…
              <Loader2 size={16} className="animate-spin" />
            </>
          ) : (
            <>
              অর্ডার ট্র্যাক করুন
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
