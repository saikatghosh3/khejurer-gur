"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";

export default function SearchField({
  value,
  placeholder,
  paramName = "q",
  className = "w-full max-w-[300px]",
}: {
  value: string;
  placeholder: string;
  paramName?: string;
  className?: string;
}) {
  const router = useRouter();
  const [text, setText] = useState(value);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(() => {
    if (text === value) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const trimmed = text.trim();
      if (trimmed) params.set(paramName, trimmed);
      else params.delete(paramName);
      params.delete("page");
      const query = params.toString();
      startTransition(() => {
        router.replace(
          `${window.location.pathname}${query ? `?${query}` : ""}`,
          { scroll: false },
        );
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [text, value, paramName, router, startTransition]);

  return (
    <div className={`relative ${className}`}>
      <Search
        size={16}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a68d63]"
      />
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-[40px] w-full rounded-full border border-[#e3d7bf] bg-[#fffdf8] pl-10 pr-9 text-[12.5px] outline-none transition placeholder:text-[#b3a892] focus:border-green focus:ring-4 focus:ring-green/10"
      />
      {pending ? (
        <Loader2
          size={14}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-[#a68d63]"
        />
      ) : text ? (
        <button
          type="button"
          onClick={() => setText("")}
          aria-label="সার্চ মুছুন"
          className="absolute right-3 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full text-[#a68d63] transition hover:bg-[#efe7d7] hover:text-[#5a4a34]"
        >
          <X size={12} />
        </button>
      ) : null}
    </div>
  );
}
