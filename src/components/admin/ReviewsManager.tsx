"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  MessageSquareText,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import SearchField from "@/components/admin/SearchField";
import type {
  AdminReview,
  ReviewStatusFilter,
  ReviewSummary,
} from "@/lib/reviews";
import {
  buildAdminHref,
  type PageMeta,
} from "@/lib/pagination";
import type { LucideIcon } from "lucide-react";

const bn = (n: number) => n.toLocaleString("bn-BD");
const bn1 = (n: number) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const AVATAR_COLORS = [
  "#a63f27",
  "#8a5a2b",
  "#7a2a17",
  "#b06a3a",
  "#94603a",
  "#5a1a10",
];

const fieldClass =
  "h-[44px] w-full rounded-xl border border-[#e3d7bf] bg-[#fffdf8] px-3.5 text-[13.5px] text-ink outline-none transition placeholder:text-[#b3a892] focus:border-green focus:ring-4 focus:ring-green/10";
const labelClass =
  "mb-1.5 block text-[11.5px] font-semibold tracking-wide text-[#5a4a34]";

type Tab = ReviewStatusFilter;

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(iso));
}

function sortReviews(list: AdminReview[]) {
  return [...list].sort((a, b) => {
    if (a.status !== b.status) return a.status === "pending" ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <span className="flex items-center gap-[2px] text-[#e0a53b]">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          strokeWidth={1.5}
          className={
            star <= Math.round(value) ? "fill-current" : "fill-transparent opacity-35"
          }
        />
      ))}
    </span>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e7ddc9] bg-white p-4 shadow-[0_10px_30px_rgba(90,60,20,.05)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11.5px] font-medium text-[#8a7a62]">{label}</p>
          <p className="mt-1.5 truncate font-display text-[24px] font-bold leading-none text-[#2b2015]">
            {value}
          </p>
        </div>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${iconClass}`}
        >
          <Icon size={17} />
        </span>
      </div>
      <p className="mt-2.5 text-[11px] text-[#9a8b74]">{hint}</p>
    </div>
  );
}

export default function ReviewsManager({
  initial,
  counts,
  meta,
  query,
  status,
}: {
  initial: AdminReview[];
  counts: ReviewSummary;
  meta: PageMeta;
  query: string;
  status: Tab;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<AdminReview | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminReview | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    setItems(initial);
  }, [initial]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleSaved = (review: AdminReview, message: string) => {
    setItems((previous) => {
      const index = previous.findIndex((item) => item._id === review._id);
      if (index === -1) return sortReviews([review, ...previous]);
      const next = [...previous];
      next[index] = review;
      return sortReviews(next);
    });
    setEditing(null);
    setNotice({ type: "ok", text: message });
    router.refresh();
  };

  const approve = async (review: AdminReview) => {
    setBusyId(review._id);
    try {
      const response = await fetch(`/api/admin/reviews/${review._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "অনুমোদন করা যায়নি।");
      }
      if (data?.review) {
        const updated = data.review as AdminReview;
        setItems((previous) =>
          sortReviews(
            previous.map((item) =>
              item._id === updated._id ? updated : item,
            ),
          ),
        );
        setNotice({
          type: "ok",
          text: "রিভিউটি অনুমোদিত হয়েছে এবং ওয়েবসাইটে প্রকাশিত হয়েছে।",
        });
        router.refresh();
      }
    } catch (error) {
      setNotice({
        type: "err",
        text: error instanceof Error ? error.message : "অনুমোদন করা যায়নি।",
      });
    } finally {
      setBusyId(null);
    }
  };

  const removeReview = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/reviews/${confirmDelete._id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "মুছে ফেলা যায়নি।");
      }
      setItems((previous) =>
        previous.filter((item) => item._id !== confirmDelete._id),
      );
      setNotice({ type: "ok", text: "রিভিউটি মুছে ফেলা হয়েছে।" });
      setConfirmDelete(null);
      router.refresh();
    } catch (error) {
      setNotice({
        type: "err",
        text: error instanceof Error ? error.message : "মুছে ফেলা যায়নি।",
      });
    } finally {
      setDeleting(false);
    }
  };

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "all", label: "সব রিভিউ", count: counts.total },
    { key: "pending", label: "অপেক্ষমাণ", count: counts.pending },
    { key: "approved", label: "প্রকাশিত", count: counts.approved },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] font-bold leading-tight text-[#2b2015]">
            রিভিউ
          </h2>
          <p className="mt-1 text-[13px] text-[#8a7a62]">
            গ্রাহকদের মতামত অনুমোদন করুন এবং নিজের পক্ষ থেকেও রিভিউ যোগ করুন।
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 rounded-full bg-green px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_10px_20px_rgba(23,76,39,.18)] transition hover:-translate-y-0.5 hover:bg-green-600"
        >
          <Plus size={16} /> নতুন রিভিউ
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3.5 py-3 text-[12.5px] ${
            notice.type === "ok"
              ? "border-[#c8e3c2] bg-[#eef7ec] text-[#2f6b2f]"
              : "border-[#f0cfc8] bg-[#fbeceb] text-[#a8301f]"
          }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 size={16} className="mt-[1px] shrink-0" />
          ) : (
            <AlertCircle size={16} className="mt-[1px] shrink-0" />
          )}
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="মোট রিভিউ"
          value={bn(counts.total)}
          hint="সব ধরনের মতামত"
          icon={MessageSquareText}
          iconClass="bg-[#e8f0fb] text-[#2b5590]"
        />
        <StatCard
          label="অপেক্ষমাণ"
          value={bn(counts.pending)}
          hint="অনুমোদনের অপেক্ষায়"
          icon={Clock}
          iconClass="bg-[#fdf3dd] text-[#91621a]"
        />
        <StatCard
          label="প্রকাশিত"
          value={bn(counts.approved)}
          hint="ওয়েবসাইটে দৃশ্যমান"
          icon={CheckCircle2}
          iconClass="bg-[#e9f4e6] text-[#2f6b2f]"
        />
        <StatCard
          label="গড় রেটিং"
          value={bn1(counts.average)}
          hint={`${bn(counts.approved)}টি প্রকাশিত রিভিউয়ের`}
          icon={Star}
          iconClass="bg-[#efeafb] text-[#5b3fa3]"
        />
      </div>

      <div className="rounded-2xl border border-[#e7ddc9] bg-white shadow-[0_10px_30px_rgba(90,60,20,.05)]">
        <div className="flex flex-col gap-3 border-b border-[#f0e9db] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((item) => {
              const active = status === item.key;
              return (
                <Link
                  key={item.key}
                  href={buildAdminHref("/admin/reviews", {
                    q: query || undefined,
                    status: item.key === "all" ? undefined : item.key,
                  })}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
                    active
                      ? "bg-green text-white shadow-[0_6px_14px_rgba(23,76,39,.18)]"
                      : "bg-[#f7f2e7] text-[#7d705d] hover:bg-[#efe7d7]"
                  }`}
                >
                  {item.label}
                  <span
                    className={`rounded-full px-1.5 py-[1px] text-[10px] ${
                      active ? "bg-white/20" : "bg-white text-[#9a8b74]"
                    }`}
                  >
                    {bn(item.count)}
                  </span>
                </Link>
              );
            })}
          </div>

          <SearchField
            value={query}
            placeholder="নাম বা মতামত খুঁজুন…"
            className="w-full max-w-[300px]"
          />
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <MessageSquareText size={30} className="text-[#b6a685]" />
            <p className="mt-2 text-[13px] font-medium text-[#8a7a62]">
              কোনো রিভিউ পাওয়া যায়নি
            </p>
            <p className="mt-1 text-[11.5px] text-[#a1937c]">
              ফিল্টার বদলে দেখুন অথবা নতুন রিভিউ যোগ করুন।
            </p>
          </div>
        ) : (
          <div className="grid gap-3 p-4 lg:grid-cols-2">
            {items.map((review, index) => {
              const pending = review.status === "pending";
              return (
                <article
                  key={review._id}
                  className={`relative flex flex-col rounded-xl border bg-[#fbf7ee] p-4 pl-5 ${
                    pending
                      ? "border-[#ecd8a5] border-l-[4px] border-l-[#d7a33a]"
                      : "border-[#eee4d2]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white"
                        style={{
                          backgroundColor:
                            AVATAR_COLORS[
                              (meta.from + index - 1) % AVATAR_COLORS.length
                            ],
                        }}
                      >
                        {review.name.slice(0, 1)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <b className="truncate text-[13px] text-[#3b2f22]">
                            {review.name}
                          </b>
                          {review.verified && (
                            <BadgeCheck
                              size={14}
                              className="shrink-0 text-[#a63f27]"
                            />
                          )}
                        </div>
                        <p className="truncate text-[10.5px] text-[#9a8b74]">
                          {review.location || "এলাকা দেওয়া হয়নি"} ·{" "}
                          {review.dateLabel}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold leading-none ${
                        pending
                          ? "border-[#f0dcae] bg-[#fdf3dd] text-[#91621a]"
                          : "border-[#c8e3c2] bg-[#e9f4e6] text-[#2f6b2f]"
                      }`}
                    >
                      {pending ? "অপেক্ষমাণ" : "প্রকাশিত"}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <Stars value={review.rating} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-[2px] text-[9.5px] font-semibold text-[#8a7a62] ring-1 ring-[#eee4d2]">
                      {review.source === "customer" ? (
                        <UserRound size={10} />
                      ) : (
                        <ShieldCheck size={10} />
                      )}
                      {review.source === "customer" ? "গ্রাহক" : "অ্যাডমিন"}
                    </span>
                    <span
                      className="text-[10px] text-[#a1937c]"
                      title={formatDate(review.createdAt)}
                    >
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  <p className="mt-2.5 flex-1 text-[12.5px] leading-[1.8] text-[#5a4a34]">
                    “{review.text}”
                  </p>

                  <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-dashed border-[#e6dac6] pt-2.5">
                    {pending && (
                      <button
                        onClick={() => approve(review)}
                        disabled={busyId === review._id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#e9f4e6] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#2f6b2f] transition hover:bg-[#dcecd7] disabled:opacity-50"
                      >
                        <Check size={14} />
                        {busyId === review._id ? "অনুমোদন হচ্ছে…" : "অনুমোদন"}
                      </button>
                    )}
                    <button
                      onClick={() => setEditing(review)}
                      title="এডিট করুন"
                      className="grid h-8 w-8 place-items-center rounded-lg text-[#2b5590] transition hover:bg-[#e8f0fb]"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(review)}
                      title="ডিলিট করুন"
                      className="grid h-8 w-8 place-items-center rounded-lg text-[#a8301f] transition hover:bg-[#fbeceb]"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Pagination
          basePath="/admin/reviews"
          params={{
            q: query || undefined,
            status: status === "all" ? undefined : status,
          }}
          meta={meta}
        />
      </div>

      {editing && (
        <ReviewModal
          review={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#101a12]/55 p-4 backdrop-blur-sm"
          onClick={() => (deleting ? undefined : setConfirmDelete(null))}
        >
          <div
            className="w-full max-w-[400px] animate-product-in rounded-2xl border border-[#e7ddc9] bg-white p-6 shadow-[0_24px_60px_rgba(20,40,20,.25)]"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="grid h-11 w-11 place-items-center rounded-full bg-[#fbeceb] text-[#a8301f]">
              <Trash2 size={20} />
            </div>
            <h3 className="mt-4 text-[17px] font-bold text-[#2b2015]">
              রিভিউটি মুছে ফেলবেন?
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8a7a62]">
              <b className="text-[#5a4a34]">{confirmDelete.name}</b> এর
              মতামতটি স্থায়ীভাবে মুছে যাবে। এই কাজটি ফিরিয়ে আনা যাবে না।
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="h-[42px] flex-1 rounded-xl border border-[#e2d6c0] bg-white text-[12.5px] font-semibold text-[#6b5c45] transition hover:bg-[#f7f2e7] disabled:opacity-60"
              >
                বাতিল
              </button>
              <button
                onClick={removeReview}
                disabled={deleting}
                className="h-[42px] flex-1 rounded-xl bg-[#a8301f] text-[12.5px] font-semibold text-white transition hover:bg-[#8f281a] disabled:opacity-60"
              >
                {deleting ? "মুছছে…" : "হ্যাঁ, মুছুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type ReviewFormState = {
  name: string;
  location: string;
  rating: number;
  text: string;
  verified: boolean;
  published: boolean;
};

function ReviewModal({
  review,
  onClose,
  onSaved,
}: {
  review: AdminReview | null;
  onClose: () => void;
  onSaved: (review: AdminReview, message: string) => void;
}) {
  const [form, setForm] = useState<ReviewFormState>(
    review
      ? {
          name: review.name,
          location: review.location,
          rating: review.rating,
          text: review.text,
          verified: review.verified,
          published: review.status === "approved",
        }
      : {
          name: "",
          location: "",
          rating: 5,
          text: "",
          verified: true,
          published: true,
        },
  );
  const [hover, setHover] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = <K extends keyof ReviewFormState>(
    key: K,
    value: ReviewFormState[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.text.trim() || form.rating < 1) {
      setError("অনুগ্রহ করে নাম, রেটিং এবং মতামত লিখুন।");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(
        review ? `/api/admin/reviews/${review._id}` : "/api/admin/reviews",
        {
          method: review ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            location: form.location.trim(),
            rating: form.rating,
            text: form.text.trim(),
            verified: form.verified,
            status: form.published ? "approved" : "pending",
          }),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "সংরক্ষণ করা যায়নি।");
      }
      onSaved(
        data.review as AdminReview,
        review ? "রিভিউ আপডেট হয়েছে।" : "নতুন রিভিউ যোগ হয়েছে।",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "সংরক্ষণ করা যায়নি।",
      );
      setSaving(false);
    }
  };

  const active = hover || form.rating;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-[#101a12]/55 p-4 backdrop-blur-sm sm:items-center"
      onClick={() => (saving ? undefined : onClose())}
    >
      <form
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="my-auto w-full max-w-[540px] animate-product-in rounded-2xl border border-[#e7ddc9] bg-white shadow-[0_24px_60px_rgba(20,40,20,.25)]"
      >
        <div className="flex items-center justify-between border-b border-[#f0e9db] px-6 py-4">
          <div>
            <h3 className="text-[17px] font-bold text-[#2b2015]">
              {review ? "রিভিউ এডিট" : "নতুন রিভিউ"}
            </h3>
            <p className="mt-0.5 text-[11.5px] text-[#9a8b74]">
              {review
                ? review.source === "customer"
                  ? "গ্রাহকের জমা দেওয়া মতামত"
                  : "অ্যাডমিনের যোগ করা মতামত"
                : "নিজের পক্ষ থেকে গ্রাহকের মতামত যোগ করুন"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="grid h-8 w-8 place-items-center rounded-lg text-[#8a7a62] hover:bg-[#f4f0e7] disabled:opacity-50"
            aria-label="বন্ধ করুন"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-4 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={labelClass}>নাম *</span>
              <input
                required
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="গ্রাহকের নাম"
                className={fieldClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>এলাকা</span>
              <input
                value={form.location}
                onChange={(event) => update("location", event.target.value)}
                placeholder="শহর / জেলা"
                className={fieldClass}
              />
            </label>
          </div>

          <div>
            <span className={labelClass}>রেটিং *</span>
            <div
              className="flex items-center gap-1"
              onMouseLeave={() => setHover(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${bn(star)} স্টার`}
                  aria-pressed={form.rating === star}
                  onMouseEnter={() => setHover(star)}
                  onFocus={() => setHover(star)}
                  onBlur={() => setHover(0)}
                  onClick={() => update("rating", star)}
                  className={`text-[#e0a53b] transition-transform hover:scale-110 ${
                    star <= active ? "" : "text-[#d8c6ad]"
                  }`}
                >
                  <Star
                    size={26}
                    strokeWidth={1.5}
                    className={
                      star <= active ? "fill-current" : "fill-transparent"
                    }
                  />
                </button>
              ))}
              <span className="ml-2 text-[12px] font-semibold text-[#91621a]">
                {bn(form.rating)} / ৫
              </span>
            </div>
          </div>

          <label className="block">
            <span className={labelClass}>মতামত *</span>
            <textarea
              required
              value={form.text}
              onChange={(event) => update("text", event.target.value)}
              placeholder="গ্রাহকের মতামত লিখুন…"
              className="min-h-[110px] w-full resize-y rounded-xl border border-[#e3d7bf] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] text-ink outline-none transition placeholder:text-[#b3a892] focus:border-green focus:ring-4 focus:ring-green/10"
            />
            <span className="mt-1 block text-right text-[10.5px] text-[#a1937c]">
              {bn(form.text.length)} / {bn(1200)}
            </span>
          </label>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#eee4d2] bg-[#fbf7ee] px-3.5 py-2.5">
              <input
                type="checkbox"
                checked={form.verified}
                onChange={(event) => update("verified", event.target.checked)}
                className="h-4 w-4 accent-[#174c27]"
              />
              <span className="text-[12px] font-medium text-[#4a3a26]">
                ভেরিফাইড গ্রাহক হিসেবে দেখান
              </span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#eee4d2] bg-[#fbf7ee] px-3.5 py-2.5">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(event) => update("published", event.target.checked)}
                className="h-4 w-4 accent-[#174c27]"
              />
              <span className="text-[12px] font-medium text-[#4a3a26]">
                ওয়েবসাইটে প্রকাশ করুন
              </span>
            </label>
          </div>

          {!form.published && (
            <p className="rounded-xl border border-[#f0dcae] bg-[#fdf3dd] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#91621a]">
              এই রিভিউটি অপেক্ষমাণ হিসেবে থাকবে এবং ওয়েবসাইটে দেখা যাবে না।
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#f0cfc8] bg-[#fbeceb] px-3.5 py-3 text-[12.5px] text-[#a8301f]"
            >
              <AlertCircle size={16} className="mt-[1px] shrink-0" />
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-2.5 border-t border-[#f0e9db] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-[44px] flex-1 rounded-xl border border-[#e2d6c0] bg-white text-[12.5px] font-semibold text-[#6b5c45] transition hover:bg-[#f7f2e7] disabled:opacity-60"
          >
            বাতিল
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-[44px] flex-1 rounded-xl bg-green text-[12.5px] font-semibold text-white transition hover:bg-green-600 disabled:opacity-60"
          >
            {saving
              ? "সংরক্ষণ হচ্ছে…"
              : review
                ? "আপডেট করুন"
                : "রিভিউ যোগ করুন"}
          </button>
        </div>
      </form>
    </div>
  );
}
