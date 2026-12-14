"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, BadgeCheck, Check, ChevronLeft, ChevronRight, Quote, Star, X } from "lucide-react";
import Reveal from "./Reveal";
import type { StoreReview as Review } from "@/types/review";

const RUST = "#a63f27";

const AVATAR_COLORS = ["#a63f27", "#8a5a2b", "#7a2a17", "#b06a3a", "#94603a", "#5a1a10"];
const RATING_LABEL = ["", "খুব খারাপ", "খারাপ", "মাঝারি", "ভালো", "অসাধারণ"];

const bn = (n: number | string) =>
  String(n).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

const dots = {
  backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,.16) 1px, transparent 1.5px)",
  backgroundSize: "22px 22px",
};

const field =
  "w-full rounded-[5px] border border-[#e5d9c5] bg-white px-3 py-[10px] text-[13px] text-[#333] outline-none placeholder:text-[#aaa398] transition-colors focus:border-[#a63f27]";

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <div className="flex items-center gap-[2px] text-[#e0a53b]">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          strokeWidth={1.5}
          className={s <= Math.round(value) ? "fill-current" : "fill-transparent opacity-35"}
        />
      ))}
    </div>
  );
}

function ReviewCard({ review, index }: { review: Review; index: number }) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[6px] bg-[#fef6e4] p-5 pt-6 shadow-[0_8px_24px_rgba(90,40,20,0.08)] ring-1 ring-[#ecdcc4]">
      <span aria-hidden className="absolute inset-x-0 top-0 h-[5px] opacity-30" style={{
        backgroundImage: `radial-gradient(circle at 4px -1px, ${RUST} 3px, transparent 3.5px)`,
        backgroundSize: "8px 5px",
        backgroundRepeat: "repeat-x",
      }} />

      <div className="flex items-start justify-between gap-3">
        <Stars value={review.rating} />
        {review.user ? (
          <span className="rounded-full bg-[#f5b83d] px-2 py-[2px] text-[9px] font-bold text-[#4a1a0e]">নতুন</span>
        ) : (
          <Quote size={18} className="shrink-0 text-[#e7c9b4]" />
        )}
      </div>

      <p className="mt-3 flex-1 text-[13px] leading-[1.9] text-[#4a2a1c]">“{review.text}”</p>

      <div className="mt-4 flex items-center gap-3 border-t border-dashed border-[#e0cdb3] pt-3">
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white"
          style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] }}
        >
          {review.name.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <b className="truncate text-[13px] text-[#5a1a10]">{review.name}</b>
            {review.verified && <BadgeCheck size={14} className="shrink-0" style={{ color: RUST }} />}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-[#8a7a6a]">
            {review.location && <span>{review.location}</span>}
            {review.location && <span>·</span>}
            <span>{review.date}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function ReviewSlider({ reviews }: { reviews: Review[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(0);
  const pausedRef = useRef(false);
  const [active, setActive] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const step = stepRef.current || track.clientWidth || 1;
    const i = Math.round(track.scrollLeft / step);
    setActive(Math.max(0, Math.min(reviews.length - 1, i)));
    setAtStart(track.scrollLeft <= 2);
    setAtEnd(track.scrollLeft >= track.scrollWidth - track.clientWidth - 2);
  }, [reviews.length]);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap || "") || 0;
    const cardW = first ? first.getBoundingClientRect().width : track.clientWidth;
    stepRef.current = cardW + gap;
    sync();
  }, [sync]);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => sync();
    track.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => {
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, [measure, sync]);

  const stepMove = (dir: number) => {
    const track = trackRef.current;
    if (!track) return;
    const step = stepRef.current || track.clientWidth || 1;
    const max = track.scrollWidth - track.clientWidth;
    const target = Math.max(0, Math.min(max, track.scrollLeft + dir * step));
    track.scrollTo({ left: target, behavior: "smooth" });
  };

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const step = stepRef.current || track.clientWidth || 1;
    const max = track.scrollWidth - track.clientWidth;
    const target = Math.max(0, Math.min(max, i * step));
    track.scrollTo({ left: target, behavior: "smooth" });
  };

  /* autoplay — respect reduced-motion, pause on hover/focus/touch */
  useEffect(() => {
    if (reviews.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (pausedRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      const step = stepRef.current || track.clientWidth || 1;
      const max = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= max - 4) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollTo({ left: Math.min(max, track.scrollLeft + step), behavior: "smooth" });
      }
    }, 4800);
    return () => window.clearInterval(id);
  }, [reviews.length]);

  const arrowBtn =
    "grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#e2d3ba] bg-[#fffdf8] text-[#a63f27] shadow-[0_6px_16px_rgba(120,60,30,0.08)] transition hover:-translate-y-0.5 hover:border-[#a63f27] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0";

  return (
    <div
      className="min-w-0"
      onMouseEnter={() => (pausedRef.current = true)}
      onMouseLeave={() => (pausedRef.current = false)}
      onFocusCapture={() => (pausedRef.current = true)}
      onBlurCapture={() => (pausedRef.current = false)}
      onTouchStart={() => (pausedRef.current = true)}
      onTouchEnd={() => {
        window.setTimeout(() => (pausedRef.current = false), 2500);
      }}
    >
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((r, i) => (
          <div
            key={r.id}
            className="w-[calc(100%-3rem)] shrink-0 snap-start sm:w-[calc(50%-8px)]"
          >
            <ReviewCard review={r} index={i} />
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="আগের রিভিউ"
          onClick={() => stepMove(-1)}
          disabled={atStart}
          className={arrowBtn}
        >
          <ChevronLeft size={18} />
        </button>

        {reviews.length <= 10 ? (
          <div className="flex max-w-[240px] flex-wrap items-center justify-center gap-1.5">
            {reviews.map((r, i) => (
              <button
                key={r.id}
                type="button"
                aria-label={`রিভিউ ${bn(i + 1)}`}
                aria-current={i === active}
                onClick={() => goTo(i)}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  i === active ? "w-5 bg-[#a63f27]" : "w-1.5 bg-[#d8c6ad] hover:bg-[#c4a79b]"
                }`}
              />
            ))}
          </div>
        ) : (
          <span className="min-w-[64px] text-center text-[12px] font-semibold text-[#8a7a6a]">
            {bn(active + 1)} / {bn(reviews.length)}
          </span>
        )}

        <button
          type="button"
          aria-label="পরের রিভিউ"
          onClick={() => stepMove(1)}
          disabled={atEnd}
          className={arrowBtn}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

function ReviewDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setDone(false);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim() || rating < 1) {
      setError("অনুগ্রহ করে নাম, রেটিং এবং আপনার মতামত দিন।");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          location: location.trim(),
          rating,
          text: text.trim(),
          website,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "মতামত জমা দেওয়া যায়নি।");
      }
      setDone(true);
      setName("");
      setLocation("");
      setText("");
      setRating(0);
      setHover(0);
      setWebsite("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "মতামত জমা দেওয়া যায়নি।",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const active = hover || rating;

  return (
    <div
      className="fixed inset-0 z-[100] flex animate-fade-in justify-end bg-[#2a1a14]/60"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-[min(460px,100%)] animate-slide-in flex-col bg-[#fffaf0] shadow-[-20px_0_60px_rgba(42,26,20,0.25)]"
      >
        {/* rust header */}
        <div className="relative overflow-hidden px-6 pb-5 pt-6 text-white" style={{ backgroundColor: RUST, ...dots }}>
          <button
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={17} />
          </button>
          <span className="font-display text-[10px] tracking-[2px] text-[#f3d9cf]">NOBANNO GUR</span>
          <h3 id="review-dialog-title" className="mt-1 text-[20px] font-bold">আপনার মতামত লিখুন</h3>
          <p className="mt-1 text-[12px] text-[#f3d9cf]">আপনার অভিজ্ঞতা অন্যদের সাহায্য করবে।</p>
        </div>

        {done ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-[#e7f0dd] text-[#3f6b3a]">
              <Check size={30} strokeWidth={3} />
            </span>
            <h4 className="text-[20px] font-bold text-[#5a1a10]">ধন্যবাদ!</h4>
            <p className="text-[13px] leading-[1.8] text-[#6d5a4c]">
              আপনার মতামত পর্যালোচনার জন্য জমা হয়েছে। অনুমোদনের পর
              ওয়েবসাইটে প্রকাশ পাবে।
            </p>
            <button
              onClick={onClose}
              className="mt-3 cursor-pointer rounded-full px-7 py-[11px] text-[13px] font-bold text-white transition hover:bg-[#8f2f18]"
              style={{ backgroundColor: RUST }}
            >
              ঠিক আছে
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              {/* rating */}
              <div>
                <label className="text-[13px] font-medium text-[#4a2a1c]">
                  আপনার রেটিং <span style={{ color: RUST }}>*</span>
                </label>
                <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((s) => {
                    const on = s <= active;
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-label={`${bn(s)} স্টার`}
                        aria-pressed={rating === s}
                        onMouseEnter={() => setHover(s)}
                        onFocus={() => setHover(s)}
                        onBlur={() => setHover(0)}
                        onClick={() => setRating(s)}
                        className={`cursor-pointer border-0 bg-transparent p-0 text-[#e0a53b] transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f27] ${
                          on ? "" : "text-[#d8c6ad]"
                        }`}
                      >
                        <Star size={32} strokeWidth={1.4} className={on ? "fill-current" : "fill-transparent"} />
                      </button>
                    );
                  })}
                  {rating > 0 && (
                    <span className="ml-2 text-[12px] font-semibold" style={{ color: RUST }}>
                      {RATING_LABEL[rating]}
                    </span>
                  )}
                </div>
              </div>

              <label className="flex flex-col gap-[6px] text-[13px] font-medium text-[#4a2a1c]">
                <span>
                  আপনার নাম <span style={{ color: RUST }}>*</span>
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার নাম লিখুন"
                  className={field}
                />
              </label>

              <label className="flex flex-col gap-[6px] text-[13px] font-medium text-[#4a2a1c]">
                <span>এলাকা</span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="শহর / জেলা (ঐচ্ছিক)"
                  className={field}
                />
              </label>

              <label className="flex flex-col gap-[6px] text-[13px] font-medium text-[#4a2a1c]">
                <span>
                  আপনার মতামত <span style={{ color: RUST }}>*</span>
                </span>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="পণ্য ও সেবা সম্পর্কে আপনার অভিজ্ঞতা লিখুন..."
                  className={`${field} min-h-[110px] resize-y`}
                />
              </label>

              {error && (
                <p role="alert" className="text-[12px] font-medium" style={{ color: RUST }}>
                  {error}
                </p>
              )}
            </div>

            <div className="border-t border-[#eadfce] px-6 py-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-[13px] text-[13px] font-bold text-white transition hover:bg-[#8f2f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a63f27] disabled:cursor-not-allowed disabled:opacity-60"
                style={{ backgroundColor: RUST }}
              >
                {submitting ? "পাঠানো হচ্ছে…" : "মতামত জমা দিন"}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}

export default function Reviews({ initial }: { initial: Review[] }) {
  const [reviews, setReviews] = useState<Review[]>(initial);
  const [open, setOpen] = useState(false);
  const closeDrawer = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setReviews(initial);
  }, [initial]);

  const total = reviews.length;
  const avg = total ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    return { star, count, pct: total ? Math.round((count / total) * 100) : 0 };
  });

  return (
    <section id="reviews" className="relative overflow-hidden bg-[#faf3e6] px-3 py-[76px] max-md:py-[52px]">
      <div className="mx-auto max-w-[1080px]">
        {/* heading */}
        <Reveal>
          <div className="mx-auto mb-9 max-w-[640px] px-3 text-center">
            <span
              className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[.5px]"
              style={{ color: RUST }}
            >
              ✦ সম্মানিত গ্রাহকদের
            </span>
            <h2 className="section-title mt-2 text-[#a8301f]">
              মূল্যবান কিছু মন্তব্য
            </h2>
            <p className="section-desc mt-3 text-[#6d5a4c]">
              আপনাদের ভালোবাসা ও আস্থাই আমাদের এগিয়ে যাওয়ার অনুপ্রেরণা। আপনার অভিজ্ঞতাও আমাদের জানান।
            </p>
          </div>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-[330px_1fr] lg:items-start">
          {/* summary */}
          <Reveal>
            <div
              className="relative overflow-hidden rounded-[8px] p-6 text-white shadow-[0_16px_40px_rgba(120,50,30,0.22)] lg:sticky lg:top-24"
              style={{ backgroundColor: RUST, ...dots }}
            >
              <span className="font-display text-[11px] tracking-[2px] text-[#f3d9cf]">গ্রাহক রেটিং</span>
              <div className="mt-2 flex items-end gap-2">
                <span className="font-display text-[60px] leading-none">{bn(avg.toFixed(1))}</span>
                <span className="mb-2 text-[13px] text-[#f3d9cf]">/ ৫</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Stars value={avg} size={16} />
                <span className="text-[12px] text-[#f3d9cf]">{bn(total)}টি মতামত</span>
              </div>

              <div className="mt-5 space-y-[7px]">
                {distribution.map(({ star, count, pct }) => (
                  <div key={star} className="flex items-center gap-2 text-[10px] text-[#f3d9cf]">
                    <span className="w-3 shrink-0 text-right">{bn(star)}</span>
                    <Star size={9} className="shrink-0 fill-current text-[#f3d9cf]" />
                    <span className="h-[6px] flex-1 overflow-hidden rounded-full bg-white/20">
                      <span
                        className="block h-full rounded-full bg-[#f3d9cf]"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="w-4 shrink-0 text-right">{bn(count)}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setOpen(true)}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#fef6e4] px-5 py-[12px] text-[13px] font-bold text-[#a63f27] transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                আপনার মতামত দিন
                <ArrowUpRight size={15} />
              </button>
            </div>
          </Reveal>

          {/* review slider */}
          <Reveal className="min-w-0">
            {reviews.length === 0 ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-[6px] border border-dashed border-[#e0cdb3] bg-[#fef6e4] px-6 text-center">
                <Quote size={26} className="text-[#d8b79f]" />
                <p className="mt-3 text-[14px] font-semibold text-[#5a1a10]">
                  এখনো কোনো মতামত প্রকাশিত হয়নি
                </p>
                <p className="mt-1 max-w-[280px] text-[12px] leading-[1.8] text-[#8a7a6a]">
                  আপনার অভিজ্ঞতা জানিয়ে প্রথম মতামতটি দিন।
                </p>
                <button
                  onClick={() => setOpen(true)}
                  className="mt-4 cursor-pointer rounded-full px-5 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-[#8f2f18]"
                  style={{ backgroundColor: RUST }}
                >
                  মতামত লিখুন
                </button>
              </div>
            ) : (
              <ReviewSlider reviews={reviews} />
            )}
          </Reveal>
        </div>
      </div>

      <ReviewDrawer open={open} onClose={closeDrawer} />
    </section>
  );
}
