"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error || "লগইন করা যায়নি। আবার চেষ্টা করুন।");
      }

      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "লগইন করা যায়নি। আবার চেষ্টা করুন।",
      );
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
      <label className="block">
        <span className="mb-2 block text-[12px] font-semibold tracking-wide text-[#4a3a26]">
          ইমেইল
        </span>
        <span className="relative block">
          <Mail
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a68d63]"
          />
          <input
            type="email"
            autoComplete="username"
            autoFocus
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@nobannogur.com"
            className="h-[50px] w-full rounded-xl border border-[#e3d7bf] bg-[#fffdf8] pl-11 pr-4 text-[14px] text-ink outline-none transition placeholder:text-[#b3a892] focus:border-green focus:ring-4 focus:ring-green/10"
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-2 block text-[12px] font-semibold tracking-wide text-[#4a3a26]">
          পাসওয়ার্ড
        </span>
        <span className="relative block">
          <Lock
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a68d63]"
          />
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            className="h-[50px] w-full rounded-xl border border-[#e3d7bf] bg-[#fffdf8] pl-11 pr-12 text-[14px] text-ink outline-none transition placeholder:text-[#b3a892] focus:border-green focus:ring-4 focus:ring-green/10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
            className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#8b7a5e] transition hover:bg-[#f1e9d8] hover:text-green"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </span>
      </label>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#f0c7bb] bg-[#fdf0ec] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#a8301f]"
        >
          <AlertCircle size={16} className="mt-[1px] shrink-0" />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="group flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-green text-[15px] font-semibold text-white shadow-[0_12px_24px_rgba(23,76,39,.22)] transition hover:-translate-y-0.5 hover:bg-green-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            লগইন হচ্ছে…
          </>
        ) : (
          <>
            প্যানেলে প্রবেশ করুন
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </>
        )}
      </button>
    </form>
  );
}
