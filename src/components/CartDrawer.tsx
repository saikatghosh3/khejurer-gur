"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronRight,
  Loader2,
  Minus,
  PackageSearch,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_MIN,
  ORDER_SOURCE_LABEL,
} from "@/lib/constants";
import type { Product } from "@/types/product";

const bn = (n: number) => n.toLocaleString("bn-BD");
const tk = (n: number) => `৳${n.toLocaleString("bn-BD")}`;

const labelClass =
  "flex flex-col gap-1.5 text-[11.5px] font-semibold text-[#5a4a34]";
const fieldClass =
  "w-full rounded-[9px] border border-[#e5d9c5] bg-white px-3 py-2.5 text-[12.5px] text-[#333] outline-none placeholder:text-[#b0a89b] focus:border-[#a8301f] focus:ring-2 focus:ring-[#a8301f]/10";

type Step = "cart" | "checkout" | "success";

type Placed = {
  orderNumber: string;
  trackingCode: string;
};

export default function CartDrawer({
  open,
  onClose,
  qty,
  setQty,
  products,
  onPlaced,
}: {
  open: boolean;
  onClose: () => void;
  qty: Record<number, number>;
  setQty: (id: number, n: number) => void;
  products: Product[];
  onPlaced?: () => void;
}) {
  const [step, setStep] = useState<Step>("cart");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<Placed | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep("cart");
    setError("");
    setPlaced(null);
  }, [open]);

  const selected = useMemo(
    () => products.filter((p) => (qty[p.id] || 0) > 0),
    [products, qty],
  );
  const subtotal = useMemo(
    () => selected.reduce((sum, p) => sum + p.price * (qty[p.id] || 0), 0),
    [selected, qty],
  );
  const delivery =
    subtotal === 0 || subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  if (!open) return null;

  const goCheckout = () => {
    if (selected.length === 0) return;
    setError("");
    setStep("checkout");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (selected.length === 0) {
      setError("আপনার কার্টে কোনো পণ্য নেই।");
      return;
    }
    if (name.trim().length < 2) {
      setError("আপনার নাম লিখুন।");
      return;
    }
    if (!/^01[0-9]{9}$/.test(phone.trim())) {
      setError("সঠিক মোবাইল নাম্বার দিন (যেমন 017XXXXXXXX)।");
      return;
    }
    if (address.trim().length < 5) {
      setError("সম্পূর্ণ ঠিকানা লিখুন।");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone, address },
          items: selected.map((p) => ({ id: p.id, qty: qty[p.id] || 0 })),
          note,
          source: "cart",
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "অর্ডার সম্পন্ন করা যায়নি।");
      }
      setPlaced({
        orderNumber: data?.orderNumber ?? "",
        trackingCode: data?.trackingCode ?? "",
      });
      setStep("success");
      onPlaced?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "অর্ডার সম্পন্ন করা যায়নি।",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    step === "cart"
      ? "আপনার শপিং কার্ট"
      : step === "checkout"
        ? "অর্ডার চেকআউট"
        : "অর্ডার সম্পন্ন";

  return (
    <div
      className="fixed inset-0 z-[100] flex animate-fade-in justify-end bg-[#101a12]/[0.66]"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-[min(460px,100%)] animate-slide-in flex-col bg-cream-bg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-7 pb-5 pt-7 max-md:px-5">
          <div>
            <small className="font-display text-[10px] tracking-[2px] text-[#b18448]">
              NOBANNO GUR
            </small>
            <h3 className="my-[5px] text-[23px] text-green">{title}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="close"
            className="cursor-pointer border-0 bg-transparent text-green"
          >
            <X />
          </button>
        </div>

        {step !== "success" && (
          <Stepper step={step} />
        )}

        <div className="flex-1 overflow-y-auto px-7 max-md:px-5">
          {step === "cart" && (
            <CartStep
              items={selected}
              qty={qty}
              setQty={setQty}
              onClose={onClose}
            />
          )}

          {step === "checkout" && (
            <form
              id="cart-checkout-form"
              onSubmit={submit}
              className="py-5"
              noValidate
            >
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep("cart");
                }}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#8a7a62] transition hover:text-green"
              >
                <ArrowLeft size={14} /> কার্টে ফিরে যান
              </button>

              <div className="mt-4 rounded-xl border border-[#e7ddc9] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[1.2px] text-[#a18452]">
                  <ShoppingBag size={12} /> অর্ডার সারাংশ
                </p>
                <div className="mt-2.5 space-y-1.5 text-[12px] text-[#7d705d]">
                  <div className="flex justify-between">
                    <span>পণ্য ({bn(selected.length)} ধরনের)</span>
                    <b className="text-[#3b2f22]">{tk(subtotal)}</b>
                  </div>
                  <div className="flex justify-between">
                    <span>ডেলিভারি চার্জ</span>
                    <b className="text-[#3b2f22]">
                      {subtotal === 0
                        ? "—"
                        : delivery === 0
                          ? "ফ্রি"
                          : tk(delivery)}
                    </b>
                  </div>
                  <div className="flex justify-between border-t border-[#f0e9db] pt-2 text-[13px] font-bold text-[#2b2015]">
                    <span>সর্বমোট</span>
                    <span className="text-orange">{tk(total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3.5">
                <label className={labelClass}>
                  <span>
                    আপনার নাম<span className="text-[#a8301f]">*</span>
                  </span>
                  <input
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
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
                    autoComplete="tel"
                    pattern="01[0-9]{9}"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="01XXXXXXXXX"
                    className={fieldClass}
                  />
                </label>
                <label className={labelClass}>
                  <span>
                    ঠিকানা<span className="text-[#a8301f]">*</span>
                  </span>
                  <span className="text-[10px] font-normal text-[#a1937c]">
                    পুরো ঠিকানা লিখুন, এলাকা, থানা, জেলাসহ
                  </span>
                  <textarea
                    required
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="বাসা / রোড, এলাকা, থানা, জেলা"
                    className={`${fieldClass} min-h-[82px] resize-y`}
                  />
                </label>
                <label className={labelClass}>
                  <span>নোট (ঐচ্ছিক)</span>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="ডেলিভারি সম্পর্কে বিশেষ নির্দেশনা"
                    className={`${fieldClass} min-h-[62px] resize-y`}
                  />
                </label>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-[8px] bg-[#fdf0dc] p-3 text-[11px] leading-[1.6] text-[#7a4a2a]">
                <span className="mt-[2px] grid h-[16px] w-[16px] shrink-0 place-items-center rounded-full bg-[#b23a22] text-white">
                  <Check size={10} strokeWidth={3.5} />
                </span>
                <p>
                  <b className="text-[#5a1a10]">ক্যাশ অন ডেলিভারি</b> — পণ্য
                  হাতে পেয়ে মূল্য পরিশোধ করুন।
                </p>
              </div>

              <button type="submit" className="sr-only" tabIndex={-1}>
                অর্ডার নিশ্চিত করুন
              </button>
            </form>
          )}

          {step === "success" && (
            <div className="flex flex-col items-center py-8 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#e9f4e6] text-[#2f6b2f]">
                <Check size={30} strokeWidth={2.5} />
              </span>
              <h4 className="mt-4 text-[21px] font-bold text-green">
                ধন্যবাদ, অর্ডার সফল হয়েছে!
              </h4>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                আপনার অর্ডারটি গ্রহণ করা হয়েছে। আমরা শীঘ্রই ফোন করে নিশ্চিত
                করব।
              </p>

              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#f1e9d8] px-2.5 py-1 text-[10px] font-bold text-[#8a5a24]">
                {ORDER_SOURCE_LABEL.cart}
              </span>

              <div className="mt-5 w-full rounded-xl border border-[#e7ddc9] bg-white p-4 text-left">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-muted">অর্ডার নম্বর</span>
                  <b className="font-display tracking-wide text-green">
                    {placed?.orderNumber || "—"}
                  </b>
                </div>
                <div className="mt-3 rounded-lg bg-[#fbf3e2] px-3 py-2.5">
                  <p className="text-[9.5px] font-bold uppercase tracking-[1.4px] text-[#9b6c36]">
                    ট্র্যাকিং কোড
                  </p>
                  <p className="font-display text-[17px] font-bold tracking-[2px] text-[#5a1a10]">
                    {placed?.trackingCode || "—"}
                  </p>
                </div>
                {placed?.trackingCode && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link
                      href={`/invoice/${placed.trackingCode}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-md bg-[#5a1a10] px-2 py-2 text-[11px] font-bold text-white transition hover:bg-[#3f120b]"
                    >
                      <ReceiptText size={13} /> ইনভয়েস
                    </Link>
                    <Link
                      href={`/track/${placed.trackingCode}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-md border border-[#2f6b2f] bg-white px-2 py-2 text-[11px] font-bold text-[#2f6b2f] transition hover:bg-[#eef7ec]"
                    >
                      <PackageSearch size={13} /> ট্র্যাক করুন
                    </Link>
                  </div>
                )}
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#8a7a62]">
                <ShieldCheck size={13} /> ইনভয়েস ও ট্র্যাকিং কোড সংরক্ষণ করুন
              </p>
            </div>
          )}
        </div>

        {step === "cart" && selected.length > 0 && (
          <footer className="border-t border-line px-7 py-5 max-md:px-5">
            <div className="flex items-center justify-between text-[12.5px] text-green">
              <span>সাবটোটাল</span>
              <b>{tk(subtotal)}</b>
            </div>
            <div className="mt-1 flex items-center justify-between text-[11.5px] text-muted">
              <span>ডেলিভারি</span>
              <b className="text-green">
                {delivery === 0 ? "ফ্রি" : tk(delivery)}
              </b>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-line pt-2.5">
              <span className="text-[13px] font-semibold text-green">
                সর্বমোট
              </span>
              <strong className="font-display text-[25px] font-semibold text-orange">
                {tk(total)}
              </strong>
            </div>
            <button
              onClick={goCheckout}
              className="btn btn-primary mt-3 w-full"
            >
              চেকআউট করুন <ChevronRight size={16} />
            </button>
            <p className="mt-2 text-center text-[10.5px] text-muted">
              {tk(FREE_DELIVERY_MIN)} বা তার বেশি অর্ডারে ডেলিভারি ফ্রি
            </p>
          </footer>
        )}

        {step === "checkout" && (
          <footer className="border-t border-line px-7 py-5 max-md:px-5">
            {error && (
              <p
                role="alert"
                className="mb-3 flex items-start gap-1.5 rounded-lg bg-[#fbeceb] px-3 py-2 text-[11.5px] leading-relaxed text-[#a8301f]"
              >
                <AlertCircle size={14} className="mt-[1px] shrink-0" />
                {error}
              </p>
            )}
            <div className="flex items-center justify-between text-[12px] text-muted">
              <span>সর্বমোট (ডেলিভারিসহ)</span>
              <strong className="font-display text-[22px] text-orange">
                {tk(total)}
              </strong>
            </div>
            <button
              type="submit"
              form="cart-checkout-form"
              disabled={submitting}
              className="btn btn-primary mt-3 w-full disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {submitting ? (
                <>
                  অর্ডার প্রক্রিয়া চলছে… <Loader2 size={16} className="animate-spin" />
                </>
              ) : (
                <>
                  অর্ডার নিশ্চিত করুন <Check size={16} />
                </>
              )}
            </button>
          </footer>
        )}

        {step === "success" && (
          <footer className="border-t border-line px-7 py-5 max-md:px-5">
            <button onClick={onClose} className="btn btn-primary w-full">
              আরও কেনাকাটা করুন
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const active = step === "checkout" ? 1 : 0;
  return (
    <div className="flex items-center gap-2 border-b border-line px-7 py-3.5 max-md:px-5">
      {["কার্ট", "তথ্য"].map((label, index) => {
        const done = index < active;
        const current = index === active;
        return (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                done || current
                  ? "bg-green text-white"
                  : "bg-[#ece5d6] text-[#9a8b74]"
              }`}
            >
              {done ? <Check size={11} /> : bn(index + 1)}
            </span>
            <span
              className={`text-[11px] font-semibold ${
                current ? "text-green" : "text-[#9a8b74]"
              }`}
            >
              {label}
            </span>
            {index === 0 && (
              <span className="h-px flex-1 bg-[#e7ddc9]" aria-hidden="true" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function CartStep({
  items,
  qty,
  setQty,
  onClose,
}: {
  items: Product[];
  qty: Record<number, number>;
  setQty: (id: number, n: number) => void;
  onClose: () => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center py-10 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-[#f1e9d8] text-[#8a5a24]">
          <ShoppingBag size={28} />
        </span>
        <h4 className="mb-[5px] mt-[15px] text-[22px] text-green">
          আপনার কার্ট খালি
        </h4>
        <p className="mb-[22px] text-[13px] text-muted">
          পছন্দের গুড় যোগ করে কেনাকাটা শুরু করুন।
        </p>
        <button className="btn btn-primary" onClick={onClose}>
          কেনাকাটা চালিয়ে যান
        </button>
      </div>
    );
  }

  return (
    <div className="py-2">
      {items.map((product) => (
        <div
          key={product.id}
          className="flex items-center gap-[13px] border-b border-line py-[17px]"
        >
          <div className="relative h-[75px] w-[75px] shrink-0 bg-[#faf9f5]">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="70px"
              className="object-contain"
            />
          </div>
          <div className="flex flex-1 flex-col gap-[5px]">
            <b className="text-green">{product.name}</b>
            <span className="text-[13px] text-orange">
              {tk(product.price)}
            </span>
            <div className="flex h-[34px] w-fit items-center gap-[10px] border border-line px-[7px]">
              <button
                onClick={() => setQty(product.id, (qty[product.id] || 0) - 1)}
                aria-label="কমান"
                className="grid cursor-pointer place-items-center border-0 bg-transparent p-[3px] text-green"
              >
                <Minus size={12} />
              </button>
              <b className="text-[13px]">{bn(qty[product.id] || 0)}</b>
              <button
                onClick={() => setQty(product.id, (qty[product.id] || 0) + 1)}
                aria-label="বাড়ান"
                className="grid cursor-pointer place-items-center border-0 bg-transparent p-[3px] text-green"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>
          <button
            className="cursor-pointer border-0 bg-transparent text-[#a66b50]"
            onClick={() => setQty(product.id, 0)}
            aria-label="সরান"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
