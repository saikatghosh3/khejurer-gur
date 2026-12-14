"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  MapPin,
  Phone,
  Printer,
  ScanLine,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import {
  ORDER_SOURCE_LABEL,
  ORDER_STATUS_LABEL,
  STORE_CONTACT,
} from "@/lib/constants";
import type { PublicOrder } from "@/lib/orders";

const bn = (n: number) => n.toLocaleString("bn-BD");
const tk = (n: number) => `৳${n.toLocaleString("bn-BD")}`;

const dateFormatter = new Intl.DateTimeFormat("bn-BD", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
});

const shortDateFormatter = new Intl.DateTimeFormat("bn-BD", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

export default function InvoiceView({ order }: { order: PublicOrder }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(order.trackingCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#e9e1d1] px-3 py-8 print:bg-white print:p-0">
      {/* Action bar */}
      <div className="no-print mx-auto mb-4 flex w-full max-w-[820px] flex-wrap items-center justify-between gap-2">
        <Link
          href={`/track/${order.trackingCode}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-[12px] font-semibold text-[#6b5c45] shadow-sm transition hover:bg-white hover:text-green"
        >
          <ArrowLeft size={14} /> ট্র্যাকিং দেখুন
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d9cdb6] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#6b5c45] transition hover:bg-[#f7f2e7]"
          >
            {copied ? (
              <>
                <Check size={14} className="text-[#2f6b2f]" /> কপি হয়েছে
              </>
            ) : (
              <>
                <Copy size={14} /> কোড কপি
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-green px-4 py-2 text-[12px] font-semibold text-white shadow-[0_10px_20px_rgba(23,76,39,.2)] transition hover:bg-green-600"
          >
            <Printer size={14} /> প্রিন্ট / PDF
          </button>
        </div>
      </div>

      {/* Invoice sheet */}
      <article className="invoice-sheet relative mx-auto w-full max-w-[820px] overflow-hidden bg-[#fffdf8] text-[#2b2015] shadow-[0_30px_70px_rgba(70,45,20,.22)] print:max-w-none print:shadow-none">
        <div className="h-2 w-full bg-gradient-to-r from-green via-[#c9901f] to-[#a8301f]" />

        <div className="p-8 max-md:p-5 print:p-0">
          {/* Header */}
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-[1.5px] border-[#2b1710] pb-5">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-[#d9b66e] bg-green text-[#f5d88c]">
                <svg viewBox="0 0 48 48" className="h-7 w-7" aria-hidden="true">
                  <path
                    d="M11 36C11 22 22 11 38 11c0 16-11 27-27 25z"
                    fill="currentColor"
                  />
                  <path
                    d="M17 30Q27 26 34 17"
                    fill="none"
                    stroke="#174c27"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <div className="leading-none">
                <p className="text-[21px] font-bold text-green">নবান্ন গুড়</p>
                <p className="mt-1.5 font-display text-[8.5px] font-semibold tracking-[3px] text-[#9b6c36]">
                  NOBANNO GUR · PURE GUR
                </p>
              </div>
            </div>

            <div className="text-right">
              <h1 className="font-display text-[30px] font-bold leading-none text-[#5a1a10] max-md:text-[24px]">
                ইনভয়েস
              </h1>
              <p className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[2.5px] text-[#a18452]">
                Invoice
              </p>
              <div className="mt-2.5 flex justify-end">
                <StatusBadge status={order.status} />
              </div>
            </div>
          </header>

          {/* Meta + Bill to */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[2px] text-[#a18452]">
                বিল প্রাপক
              </p>
              <p className="mt-1.5 text-[15px] font-bold text-[#2b2015]">
                {order.customer.name}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#6d5a4c]">
                <Phone size={13} className="shrink-0" /> {order.customer.phone}
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#6d5a4c]">
                <MapPin size={13} className="mt-[2px] shrink-0" />
                {order.customer.address}
              </p>
            </div>

            <div className="sm:justify-self-end">
              <dl className="grid grid-cols-[auto_auto] gap-x-5 gap-y-1.5 text-[12px]">
                <dt className="text-[#8a7a62]">ইনভয়েস নম্বর</dt>
                <dd className="text-right font-display font-bold tracking-wide text-[#3b2f22]">
                  {order.orderNumber}
                </dd>
                <dt className="text-[#8a7a62]">তারিখ</dt>
                <dd className="text-right font-medium text-[#3b2f22]">
                  {shortDateFormatter.format(new Date(order.createdAt))}
                </dd>
                <dt className="text-[#8a7a62]">পেমেন্ট</dt>
                <dd className="flex items-center justify-end gap-1 text-right font-medium text-[#3b2f22]">
                  <CreditCard size={12} /> ক্যাশ অন ডেলিভারি
                </dd>
                <dt className="text-[#8a7a62]">অর্ডারের মাধ্যম</dt>
                <dd className="text-right font-medium text-[#3b2f22]">
                  {ORDER_SOURCE_LABEL[order.source]}
                </dd>
                <dt className="text-[#8a7a62]">বর্তমান অবস্থা</dt>
                <dd className="text-right font-medium text-[#3b2f22]">
                  {ORDER_STATUS_LABEL[order.status]}
                </dd>
              </dl>
            </div>
          </div>

          {/* Tracking code banner */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#d9b66e] bg-[#fbf3e2] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#5a1a10] text-[#f5d88c]">
                <ScanLine size={17} />
              </span>
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[1.5px] text-[#9b6c36]">
                  ট্র্যাকিং কোড
                </p>
                <p className="font-display text-[17px] font-bold tracking-[3px] text-[#5a1a10]">
                  {order.trackingCode}
                </p>
              </div>
            </div>
            <div className="text-right text-[10.5px] leading-relaxed text-[#8a6a3a]">
              <p className="font-semibold">এই কোড দিয়ে অর্ডার ট্র্যাক করুন</p>
              <p className="text-[10px]">/track · নবান্ন গুড়</p>
            </div>
          </div>

          {/* Items */}
          <div className="mt-6 overflow-hidden rounded-xl border border-[#ece0cb]">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="bg-[#f7efe0] text-[9.5px] uppercase tracking-[1.2px] text-[#9a7a45]">
                  <th className="px-3 py-2.5 font-bold">#</th>
                  <th className="px-3 py-2.5 font-bold">পণ্য</th>
                  <th className="px-3 py-2.5 text-center font-bold">পরিমাণ</th>
                  <th className="px-3 py-2.5 text-right font-bold">দর</th>
                  <th className="px-3 py-2.5 text-right font-bold">মোট</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-t border-[#f0e7d6] align-top"
                  >
                    <td className="px-3 py-2.5 text-[#a1937c]">
                      {bn(index + 1)}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-[#3b2f22]">{item.name}</p>
                      <p className="text-[10.5px] text-[#9a8b74]">
                        {item.unit}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-center font-medium text-[#3b2f22]">
                      {bn(item.qty)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-[#3b2f22]">
                      {tk(item.price)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-[#3b2f22]">
                      {tk(item.price * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-4 flex justify-end">
            <dl className="w-full max-w-[300px] space-y-1.5 text-[12.5px]">
              <div className="flex justify-between text-[#6d5a4c]">
                <dt>সাবটোটাল</dt>
                <dd className="font-medium text-[#3b2f22]">
                  {tk(order.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#6d5a4c]">
                <dt>ডেলিভারি চার্জ</dt>
                <dd className="font-medium text-[#3b2f22]">
                  {order.delivery === 0 ? "ফ্রি" : tk(order.delivery)}
                </dd>
              </div>
              <div className="mt-1 flex items-center justify-between border-t-[1.5px] border-[#2b1710] pt-2.5">
                <dt className="text-[14px] font-bold text-[#2b2015]">
                  সর্বমোট
                </dt>
                <dd className="text-[20px] font-bold leading-none text-[#5a1a10]">
                  {tk(order.total)}
                </dd>
              </div>
            </dl>
          </div>

          {order.note && (
            <div className="mt-5 rounded-lg bg-[#fbf7ee] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#6d5a4c]">
              <span className="font-bold text-[#3b2f22]">নোট: </span>
              {order.note}
            </div>
          )}

          {/* Footer */}
          <footer className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-[#e6cfa6] pt-4">
            <div className="text-[11px] leading-relaxed text-[#8a7a62]">
              <p className="font-bold text-[#5a1a10]">ধন্যবাদ, আপনার অর্ডারের জন্য!</p>
              <p className="mt-0.5">
                অর্ডারের সময়: {dateFormatter.format(new Date(order.createdAt))}
              </p>
              <p className="mt-0.5">
                এটি একটি কম্পিউটার জেনারেটেড ইনভয়েস, কোনো সিলের প্রয়োজন নেই।
              </p>
            </div>
            <div className="text-right text-[11px] text-[#8a7a62]">
              <a
                href={STORE_CONTACT.phoneHref}
                className="inline-flex items-center gap-1 font-semibold text-green hover:underline"
              >
                <Phone size={12} /> {STORE_CONTACT.phone}
              </a>
              <p className="mt-0.5">নবান্ন গুড় · খাঁটি খেজুরের গুড়</p>
            </div>
          </footer>
        </div>
      </article>

      <p className="no-print mx-auto mt-4 max-w-[820px] text-center text-[11px] text-[#8a7a62]">
        প্রিন্ট ডায়ালগ থেকে &quot;Save as PDF&quot; নির্বাচন করে ইনভয়েসটি
        ডাউনলোড করতে পারবেন।
      </p>

      <div className="no-print mx-auto mt-3 flex max-w-[820px] justify-center">
        <Link
          href="/track"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#d9cdb6] bg-white px-4 py-2 text-[11.5px] font-semibold text-[#6b5c45] transition hover:bg-[#f7f2e7]"
        >
          অন্য অর্ডার ট্র্যাক করুন
        </Link>
      </div>
    </main>
  );
}
