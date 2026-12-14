"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Info,
  Loader2,
  Minus,
  PackageSearch,
  Plus,
  ReceiptText,
} from "lucide-react";
import { DELIVERY_FEE, FREE_DELIVERY_MIN } from "@/lib/constants";
import type { Product } from "@/types/product";
import Reveal from "./Reveal";

type Qty = Record<number, number>;
// `oldPrice` and `badge` are optional extras on a product (e.g. the combo offer).
type Item = Product & { oldPrice?: number; badge?: string };

const bn = (n: number) => n.toLocaleString("bn-BD");

const labelClass = "flex flex-col gap-[6px] text-[13px] font-medium text-[#4a2a1c]";
const fieldClass =
  "w-full rounded-[5px] border border-[#e5d9c5] bg-white px-3 py-[10px] text-[13px] text-[#333] outline-none placeholder:text-[#aaa398] focus:border-[#a8301f]";

export default function Order({
  initial = {},
  heroImage,
  products,
}: {
  initial?: Qty;
  heroImage?: Product["image"];
  products: Product[];
}) {
  const items = products as Item[];
  const [qty, setQty] = useState<Qty>(initial);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<{
    orderNumber: string;
    trackingCode: string;
  } | null>(null);
  const [error, setError] = useState(false);
  const [serverError, setServerError] = useState("");

  const subtotal = useMemo(
    () => items.reduce((sum, p) => sum + p.price * (qty[p.id] || 0), 0),
    [items, qty]
  );
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;
  const selected = items.filter((p) => (qty[p.id] || 0) > 0);

  const set = (id: number, n: number) => {
    setError(false);
    setServerError("");
    setPlaced(null);
    setQty((q) => ({ ...q, [id]: Math.max(0, n) }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (selected.length === 0) {
      setError(true);
      return;
    }
    setError(false);
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone, address },
          items: selected.map((p) => ({ id: p.id, qty: qty[p.id] || 0 })),
          source: "form",
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "অর্ডার সংরক্ষণ করা যায়নি।");
      }
      setPlaced({
        orderNumber: data?.orderNumber ?? "",
        trackingCode: data?.trackingCode ?? "",
      });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "অর্ডার সংরক্ষণ করা যায়নি।",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-[#f8f1e3] px-3 py-[76px] max-md:py-[52px]" id="order">
      <Reveal>
        <form
          onSubmit={submit}
          className="relative mx-auto max-w-[780px] bg-white px-9 pb-7 pt-9 shadow-[0_18px_50px_rgba(110,70,30,.18)] max-md:px-4 max-md:pb-6 max-md:pt-8"
        >
          <Paperclip />

          {/* Header */}
          <header className="grid grid-cols-[1fr_auto_1fr] items-center border-b-[1.5px] border-[#2b1710] pb-4">
            <Logo className="h-8 w-8 justify-self-start max-md:h-7 max-md:w-7" />
            <div className="text-center">
              <h2 className="text-[26px] font-bold leading-none text-[#5a1a10] max-md:text-[22px]">অর্ডার ফর্ম</h2>
              <p className="mt-[7px] text-[11px] text-[#7d6a5c] max-md:text-[9px]">নবান্ন গুড় - ঘরে বসেই অর্ডার</p>
            </div>
            <div className="justify-self-end text-right leading-none">
              <small className="block text-[9px] text-[#7d6a5c]">পৃষ্ঠা</small>
              <b className="mt-1 block text-[24px] text-[#a8301f] max-md:text-[19px]">০১</b>
            </div>
          </header>

          <div className="mt-6 grid grid-cols-[1.25fr_1fr] items-start gap-9 max-md:grid-cols-1 max-md:gap-7">
            {/* LEFT */}
            <div>
              <div className="relative mx-auto aspect-[4/5] w-[76%] overflow-hidden rounded-[6px] bg-[#efe3cc] shadow-[0_8px_22px_rgba(90,60,30,.2)] max-md:w-[78%]">
                <Image
                  src={heroImage ?? items[0].image}
                  alt="নবান্ন গুড়"
                  fill
                  sizes="(max-width: 768px) 70vw, 300px"
                  className="object-cover"
                  priority
                />
              </div>

              <Tag className="mt-[18px]">পছন্দের গুড় বেছে নিন</Tag>
              <div className="mt-3 flex flex-col gap-2">
                {items.map((p) => (
                  <ProductRow key={p.id} product={p} qty={qty[p.id] || 0} set={set} />
                ))}
              </div>

              <Tag className="mt-7">আপনার তথ্য দিন</Tag>
              <div className="mt-4 flex flex-col gap-4">
                <label className={labelClass}>
                  <span>
                    আপনার নাম<span className="text-[#a8301f]">*</span>
                  </span>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="আপনার পুরো নাম লিখুন"
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  <span>
                    মোবাইল নাম্বার<span className="text-[#a8301f]">*</span>
                  </span>
                  <input
                    required
                    inputMode="numeric"
                    pattern="01[0-9]{9}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  <span>
                    ঠিকানা<span className="text-[#a8301f]">*</span>
                  </span>
                  <small className="-mt-[2px] text-[10px] font-normal text-[#8f8a80]">
                    পুরো ঠিকানা লিখুন, এলাকা, থানা, জেলাসহ
                  </small>
                  <textarea
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="বাসা / রোড, এলাকা, থানা, জেলা"
                    className={`${fieldClass} min-h-[92px] resize-y`}
                  />
                </label>
              </div>
            </div>

            {/* RIGHT */}
            <aside className="md:sticky md:top-6">
              <h3 className="text-[18px] font-bold text-[#5a1a10]">অর্ডারের হিসাব</h3>

              <div className="mt-4 text-[12px] text-[#6d655c]">
                {selected.length === 0 && (
                  <p className="border-b border-[#eee6d6] py-[10px] text-[#9b948a]">আপনার পছন্দের গুড় নির্বাচন করুন।</p>
                )}
                {selected.map((p) => (
                  <div key={p.id} className="flex justify-between gap-3 border-b border-[#eee6d6] py-[10px]">
                    <span>
                      {p.name} × {bn(qty[p.id])}
                    </span>
                    <b className="whitespace-nowrap text-[#3b2a20]">৳{bn(p.price * qty[p.id])}</b>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 border-b border-[#eee6d6] py-[10px]">
                  <span className="flex items-center gap-1">
                    ডেলিভারি চার্জ
                    <span
                      title={`৳${bn(FREE_DELIVERY_MIN)} বা তার বেশি অর্ডারে ডেলিভারি ফ্রি`}
                      className="inline-flex cursor-help text-[#9b948a]"
                    >
                      <Info size={13} />
                    </span>
                  </span>
                  <b className="whitespace-nowrap text-[#3b2a20]">
                    {subtotal === 0 ? "—" : delivery === 0 ? "ফ্রি" : `৳${bn(delivery)}`}
                  </b>
                </div>
              </div>

              <div className="flex items-center justify-between py-4">
                <span className="text-[16px] font-bold text-[#3b1a10]">মোট</span>
                <strong className="text-[26px] font-bold leading-none text-[#5a1a10]">৳{bn(total)}</strong>
              </div>

              <div className="flex items-start gap-2 rounded-[6px] bg-[#fdf0dc] p-[11px] text-[11px] leading-[1.6] text-[#7a4a2a]">
                <span className="mt-[2px] grid h-[16px] w-[16px] shrink-0 place-items-center rounded-full bg-[#b23a22] text-white">
                  <Check size={10} strokeWidth={3.5} />
                </span>
                <p>
                  <b className="text-[#5a1a10]">ক্যাশ অন ডেলিভারি</b> — পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || Boolean(placed)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#a8391f] px-5 py-[13px] text-[13px] font-bold text-white transition hover:bg-[#8f2f18] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8391f] disabled:cursor-not-allowed disabled:bg-[#3f6b3a] disabled:hover:bg-[#3f6b3a]"
              >
                {placed
                  ? "অর্ডার গ্রহণ করা হয়েছে"
                  : submitting
                    ? "অর্ডার প্রক্রিয়া চলছে…"
                    : `অর্ডারটি প্লেস করুন · ৳${bn(total)}`}
                {submitting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : placed ? (
                  <Check size={15} />
                ) : (
                  <ArrowUpRight size={15} />
                )}
              </button>

              {error && (
                <p role="alert" className="mt-3 text-center text-[12px] text-[#a8301f]">
                  অন্তত একটি গুড় নির্বাচন করুন।
                </p>
              )}
              {placed && placed.trackingCode && (
                <div
                  role="status"
                  className="mt-3 rounded-[10px] border border-[#d5e6cf] bg-[#f1f8ee] p-3"
                >
                  <p className="flex items-start gap-2 text-[12px] leading-relaxed text-[#2f6b2f]">
                    <Check size={15} className="mt-[2px] shrink-0" />
                    <span>
                      ধন্যবাদ! আপনার অর্ডার নম্বর{" "}
                      <b>{placed.orderNumber}</b>। আমরা শীঘ্রই ফোন করে নিশ্চিত
                      করব।
                    </span>
                  </p>
                  <div className="mt-2 flex items-center justify-between rounded-md bg-white/70 px-2.5 py-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#8a7a62]">
                      ট্র্যাকিং কোড
                    </span>
                    <b className="font-display text-[13px] tracking-[1.5px] text-[#2b2015]">
                      {placed.trackingCode}
                    </b>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Link
                      href={`/invoice/${placed.trackingCode}`}
                      className="flex items-center justify-center gap-1.5 rounded-md bg-[#5a1a10] px-2 py-2 text-[11px] font-bold text-white transition hover:bg-[#3f120b]"
                    >
                      <ReceiptText size={13} /> ইনভয়েস
                    </Link>
                    <Link
                      href={`/track/${placed.trackingCode}`}
                      className="flex items-center justify-center gap-1.5 rounded-md border border-[#2f6b2f] bg-white px-2 py-2 text-[11px] font-bold text-[#2f6b2f] transition hover:bg-[#eef7ec]"
                    >
                      <PackageSearch size={13} /> ট্র্যাক করুন
                    </Link>
                  </div>
                </div>
              )}
              {serverError && (
                <p role="alert" className="mt-3 text-center text-[12px] text-[#a8301f]">
                  {serverError}
                </p>
              )}

              <Stamp />
            </aside>
          </div>

          {/* Footer */}
          <footer className="mt-8 flex items-center justify-between border-t border-dashed border-[#e6cfa6] pt-5">
            <p className="flex items-baseline gap-2">
              <small className="text-[10px] text-[#8f8a80]">আয়োজনে:</small>
              <b className="font-display text-[15px] text-[#2b1710]">নবান্ন গুড়</b>
            </p>
            <Logo className="h-6 w-6" />
          </footer>
        </form>
      </Reveal>
    </section>
  );
}

function Tag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-[6px] ${className}`}>
      <span className="h-[18px] w-[2px] bg-[#5a1a10]" />
      <h3 className="bg-[#f5b83d] px-[8px] py-[3px] text-[12px] font-bold leading-none text-[#4a1a0e]">{children}</h3>
    </div>
  );
}

function ProductRow({
  product,
  qty,
  set,
}: {
  product: Item;
  qty: number;
  set: (id: number, n: number) => void;
}) {
  const on = qty > 0;
  return (
    <div
      className={`flex items-center gap-[10px] rounded-[7px] border p-[10px] transition-colors max-md:gap-2 max-md:p-2 ${
        on ? "border-[#a8301f] bg-[#fff4e0] shadow-[0_0_0_1px_#a8301f]" : "border-[#e9d3a8] bg-[#fffdf8]"
      }`}
    >
      <div className="relative h-[46px] w-[46px] shrink-0 max-md:h-[40px] max-md:w-[40px]">
        <Image src={product.image} alt={product.name} fill sizes="48px" className="object-contain" />
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="text-[13px] font-bold leading-tight text-[#3b1a10] max-md:text-[12px]">{product.name}</h4>
        <div className="mt-[2px] flex flex-wrap items-baseline gap-x-[6px]">
          <strong className="text-[12px] text-[#a8301f]">৳{bn(product.price)}</strong>
          {product.oldPrice && <s className="text-[10px] text-[#a9a39a]">৳{bn(product.oldPrice)}</s>}
        </div>
        <p className="text-[10px] leading-[1.4] text-[#7d6f63]">{product.description}</p>
        {product.badge && (
          <span className="mt-[3px] inline-block rounded-full bg-[#f08a24] px-[7px] py-[1px] text-[9px] font-bold text-white">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex h-[26px] shrink-0 items-center gap-[7px] rounded-full border border-[#e4cfa5] bg-white px-[7px] max-md:gap-[4px] max-md:px-[5px]">
        <button
          type="button"
          onClick={() => set(product.id, qty - 1)}
          aria-label="কমান"
          className="grid cursor-pointer place-items-center text-[#9b948a]"
        >
          <Minus size={12} />
        </button>
        <b className="min-w-[14px] text-center text-[12px] text-[#2b1710]">{bn(qty)}</b>
        <button
          type="button"
          onClick={() => set(product.id, qty + 1)}
          aria-label="বাড়ান"
          className="grid cursor-pointer place-items-center text-[#a8301f]"
        >
          <Plus size={12} />
        </button>
      </div>

      <label className="relative grid h-[18px] w-[18px] shrink-0 cursor-pointer place-items-center">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={on}
          onChange={() => set(product.id, on ? 0 : 1)}
          aria-label={`${product.name} নির্বাচন করুন`}
        />
        <span className="absolute inset-0 rounded-[4px] border border-[#dcc79d] bg-white peer-checked:border-[#a8301f] peer-checked:bg-[#a8301f] peer-focus-visible:ring-2 peer-focus-visible:ring-[#a8301f]/40" />
        <Check size={12} strokeWidth={3.5} className="relative hidden text-white peer-checked:block" />
      </label>
    </div>
  );
}

function Paperclip() {
  return (
    <svg
      viewBox="0 0 24 48"
      className="pointer-events-none absolute -top-5 left-1/2 h-[46px] w-[23px] -translate-x-1/2 drop-shadow-[0_2px_2px_rgba(0,0,0,.25)]"
      fill="none"
      stroke="#b9b9b9"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M8 36V10a6 6 0 0 1 12 0v24a4 4 0 0 1-8 0V14" />
    </svg>
  );
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-label="নবান্ন গুড়">
      <circle cx="20" cy="20" r="19" fill="#e9f0dd" stroke="#6b936e" />
      <path d="M8 21h24l-3 10H11z" fill="#e0872b" />
      <path d="M14 21c0-6 4-9 6-9s6 3 6 9z" fill="#4c9a4a" />
      <circle cx="20" cy="15" r="2.2" fill="#f2c14e" />
    </svg>
  );
}

function Stamp() {
  const id = useId();
  return (
    <svg
      viewBox="0 0 120 120"
      className="mx-auto mt-7 h-[104px] w-[104px] -rotate-[12deg] text-[#b8483a] opacity-80 max-md:h-[92px] max-md:w-[92px]"
      aria-hidden="true"
    >
      <defs>
        <path id={id} d="M60,60 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="29" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <text fontSize="9" letterSpacing="2.2" fill="currentColor" fontWeight="700">
        <textPath href={`#${id}`} startOffset="0">
          NOBANNO GUR • PURE GUR • NOBANNO GUR •
        </textPath>
      </text>
      <text x="60" y="58" textAnchor="middle" fontSize="9" fontWeight="700" fill="currentColor">
        Nobanno
      </text>
      <text x="60" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="currentColor">
        Gur
      </text>
    </svg>
  );
}