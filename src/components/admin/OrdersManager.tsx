"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  ExternalLink,
  MapPin,
  Package,
  Phone,
  ReceiptText,
  Trash2,
  X,
} from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import SearchField from "@/components/admin/SearchField";
import StatusBadge from "@/components/admin/StatusBadge";
import StatusTimeline from "@/components/tracking/StatusTimeline";
import {
  ORDER_SOURCE_LABEL,
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/lib/constants";
import type {
  AdminOrder,
  OrderCounts,
  OrderStatusFilter,
} from "@/lib/orders";
import {
  buildAdminHref,
  type PageMeta,
} from "@/lib/pagination";

const bn = (n: number) => n.toLocaleString("bn-BD");
const tk = (n: number) => `৳${n.toLocaleString("bn-BD")}`;

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  }).format(new Date(iso));
}

type Filter = OrderStatusFilter;

export default function OrdersManager({
  initial,
  counts,
  meta,
  query,
  status,
}: {
  initial: AdminOrder[];
  counts: OrderCounts;
  meta: PageMeta;
  query: string;
  status: Filter;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminOrder | null>(null);
  const [deleting, setDeleting] = useState(false);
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

  const handleUpdated = (updated: AdminOrder) => {
    setItems((previous) =>
      previous.map((order) =>
        order._id === updated._id ? updated : order,
      ),
    );
    setSelected((previous) =>
      previous && previous._id === updated._id ? updated : previous,
    );
    setNotice({ type: "ok", text: "অর্ডার স্ট্যাটাস আপডেট হয়েছে।" });
    router.refresh();
  };

  const removeOrder = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/orders/${confirmDelete._id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "মুছে ফেলা যায়নি।");
      }
      setItems((previous) =>
        previous.filter((order) => order._id !== confirmDelete._id),
      );
      setSelected((previous) =>
        previous && previous._id === confirmDelete._id ? null : previous,
      );
      setConfirmDelete(null);
      setNotice({ type: "ok", text: "অর্ডার মুছে ফেলা হয়েছে।" });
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

  const tabs: { key: Filter; label: string }[] = [
    { key: "all", label: "সব" },
    ...ORDER_STATUSES.map((status) => ({
      key: status as Filter,
      label: ORDER_STATUS_LABEL[status],
    })),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] font-bold leading-tight text-[#2b2015]">
            অর্ডার
          </h2>
          <p className="mt-1 text-[13px] text-[#8a7a62]">
            মোট {bn(counts.all)}টি অর্ডার · {bn(counts.pending)}টি অপেক্ষমান
          </p>
        </div>
        <SearchField
          value={query}
          placeholder="অর্ডার, ট্র্যাকিং বা মোবাইল…"
          className="w-full max-w-[260px]"
        />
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

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const active = status === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildAdminHref("/admin/orders", {
                q: query || undefined,
                status: tab.key === "all" ? undefined : tab.key,
              })}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition ${
                active
                  ? "border-green bg-green text-white"
                  : "border-[#e2d6c0] bg-white text-[#6b5c45] hover:bg-[#f7f2e7]"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-[#f1e9d8] text-[#8a5a24]"
                }`}
              >
                {bn(counts[tab.key])}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#e7ddc9] bg-white shadow-[0_10px_30px_rgba(90,60,20,.05)]">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Package size={28} className="text-[#b6a685]" />
            <p className="mt-2 text-[13px] font-medium text-[#8a7a62]">
              কোনো অর্ডার পাওয়া যায়নি
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[12.5px]">
              <thead>
                <tr className="text-[10px] uppercase tracking-[1px] text-[#a1937c]">
                  <th className="px-4 py-3 font-semibold">অর্ডার</th>
                  <th className="px-4 py-3 font-semibold">কাস্টমার</th>
                  <th className="px-4 py-3 font-semibold">পণ্য</th>
                  <th className="px-4 py-3 font-semibold">মোট</th>
                  <th className="px-4 py-3 font-semibold">স্ট্যাটাস</th>
                  <th className="px-4 py-3 font-semibold">সময়</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    বিস্তারিত
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((order) => (
                  <tr
                    key={order._id}
                    className="cursor-pointer border-t border-[#f0e9db] align-middle hover:bg-[#fbf7ee]"
                    onClick={() => setSelected(order)}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-green">
                        {order.orderNumber}
                      </div>
                      <span className="mt-1 inline-flex rounded-full bg-[#f1e9d8] px-1.5 py-0.5 text-[9px] font-bold text-[#8a5a24]">
                        {ORDER_SOURCE_LABEL[order.source]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#3b2f22]">
                        {order.customer.name}
                      </div>
                      <div className="text-[11px] text-[#9a8b74]">
                        {order.customer.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-[#6b5c45]">
                      {order.items[0]?.name}
                      {order.items.length > 1 && (
                        <span className="text-[#9a8b74]">
                          {" "}
                          +{bn(order.items.length - 1)}
                        </span>
                      )}
                      <div className="text-[10.5px] text-[#a1937c]">
                        {bn(
                          order.items.reduce(
                            (sum, item) => sum + item.qty,
                            0,
                          ),
                        )}{" "}
                        টি আইটেম
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#3b2f22]">
                      {tk(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-[#9a8b74]">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelected(order);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2d6c0] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-green transition hover:bg-[#f1e9d8]"
                      >
                        <Eye size={13} /> দেখুন
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/orders"
          params={{
            q: query || undefined,
            status: status === "all" ? undefined : status,
          }}
          meta={meta}
        />
      </div>

      {selected && (
        <OrderDetail
          order={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
          onRequestDelete={() => {
            setConfirmDelete(selected);
            setSelected(null);
          }}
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
              অর্ডার মুছে ফেলবেন?
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8a7a62]">
              অর্ডার <b className="text-[#5a4a34]">{confirmDelete.orderNumber}</b>{" "}
              স্থায়ীভাবে মুছে যাবে। এই কাজটি ফিরিয়ে আনা যাবে না।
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
                onClick={removeOrder}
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

function OrderDetail({
  order,
  onClose,
  onUpdated,
  onRequestDelete,
}: {
  order: AdminOrder;
  onClose: () => void;
  onUpdated: (order: AdminOrder) => void;
  onRequestDelete: () => void;
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setStatus(order.status);
  }, [order]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyTracking = async () => {
    if (!order.trackingCode) return;
    try {
      await navigator.clipboard.writeText(order.trackingCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const saveStatus = async () => {
    if (status === order.status) {
      onClose();
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/orders/${order._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "আপডেট করা যায়নি।");
      }
      onUpdated(
        (data?.order as AdminOrder | undefined) ?? {
          ...order,
          status,
          updatedAt: new Date().toISOString(),
        },
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "আপডেট করা যায়নি।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-start justify-end bg-[#101a12]/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[480px] animate-slide-in flex-col bg-[#fbf7ee] shadow-[-12px_0_40px_rgba(20,40,20,.2)]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between border-b border-[#e7ddc9] bg-white px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#a18452]">
              অর্ডার বিস্তারিত
            </p>
            <h3 className="mt-0.5 text-[19px] font-bold text-[#2b2015]">
              {order.orderNumber}
            </h3>
            <p className="mt-0.5 text-[11px] text-[#9a8b74]">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-[#8a7a62] hover:bg-[#f4f0e7]"
            aria-label="বন্ধ করুন"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div className="rounded-2xl border border-[#e7ddc9] bg-white p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[13px] font-bold text-[#2b2015]">
                কাস্টমার
              </h4>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center rounded-full bg-[#f1e9d8] px-2 py-0.5 text-[9.5px] font-bold text-[#8a5a24]">
                  {ORDER_SOURCE_LABEL[order.source]}
                </span>
                <StatusBadge status={order.status} />
              </div>
            </div>
            <p className="mt-2 text-[14px] font-semibold text-[#3b2f22]">
              {order.customer.name}
            </p>
            <a
              href={`tel:${order.customer.phone}`}
              className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-green hover:underline"
            >
              <Phone size={13} /> {order.customer.phone}
            </a>
            <p className="mt-1.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#7d705d]">
              <MapPin size={13} className="mt-[2px] shrink-0" />
              {order.customer.address}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7ddc9] bg-white p-4">
            <h4 className="text-[13px] font-bold text-[#2b2015]">
              পণ্যসমূহ ({bn(order.items.length)})
            </h4>
            <div className="mt-3 space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#eee4d2] bg-[#fbf7ee]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="44px"
                      className="object-contain p-0.5"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-[#3b2f22]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#9a8b74]">
                      {tk(item.price)} × {bn(item.qty)}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12.5px] font-semibold text-[#3b2f22]">
                    {tk(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[#f0e9db] pt-3 text-[12px] text-[#7d705d]">
              <div className="flex justify-between">
                <span>সাবটোটাল</span>
                <span className="font-medium text-[#3b2f22]">
                  {tk(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি</span>
                <span className="font-medium text-[#3b2f22]">
                  {order.delivery === 0 ? "ফ্রি" : tk(order.delivery)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#f0e9db] pt-2 text-[14px] font-bold text-[#2b2015]">
                <span>মোট</span>
                <span className="text-green">{tk(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e7ddc9] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-[13px] font-bold text-[#2b2015]">
                ট্র্যাকিং ও ইনভয়েস
              </h4>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f1e9d8] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-[#8a5a24]">
                <ReceiptText size={11} /> Invoice
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[#f7f2e7] px-3 py-2.5">
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-[1.2px] text-[#a1937c]">
                  ট্র্যাকিং কোড
                </p>
                <p className="font-display text-[15px] font-bold tracking-[1.5px] text-[#2b2015]">
                  {order.trackingCode || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={copyTracking}
                disabled={!order.trackingCode}
                className="grid h-8 w-8 place-items-center rounded-lg border border-[#e2d6c0] bg-white text-[#6b5c45] transition hover:bg-[#f1e9d8] disabled:opacity-50"
                aria-label="ট্র্যাকিং কোড কপি করুন"
              >
                {copied ? (
                  <Check size={14} className="text-[#2f6b2f]" />
                ) : (
                  <Copy size={14} />
                )}
              </button>
            </div>
            {order.trackingCode && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href={`/invoice/${order.trackingCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-[#e2d6c0] bg-white py-2 text-[11px] font-semibold text-green transition hover:bg-[#f1e9d8]"
                >
                  <ReceiptText size={13} /> ইনভয়েস
                  <ExternalLink size={11} />
                </Link>
                <Link
                  href={`/track/${order.trackingCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-[#e2d6c0] bg-white py-2 text-[11px] font-semibold text-green transition hover:bg-[#f1e9d8]"
                >
                  <Package size={13} /> ট্র্যাকিং
                  <ExternalLink size={11} />
                </Link>
              </div>
            )}
          </div>

          {order.note && (
            <div className="rounded-2xl border border-[#e7ddc9] bg-white p-4">
              <h4 className="text-[13px] font-bold text-[#2b2015]">নোট</h4>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#7d705d]">
                {order.note}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-[#e7ddc9] bg-white p-4">
            <h4 className="text-[13px] font-bold text-[#2b2015]">
              স্ট্যাটাস পরিবর্তন
            </h4>
            <div className="mt-2.5 flex gap-2">
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as OrderStatus)
                }
                className="h-[42px] flex-1 rounded-xl border border-[#e3d7bf] bg-[#fffdf8] px-3 text-[12.5px] font-medium text-[#3b2f22] outline-none focus:border-green focus:ring-4 focus:ring-green/10"
              >
                {ORDER_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {ORDER_STATUS_LABEL[value]}
                  </option>
                ))}
              </select>
              <button
                onClick={saveStatus}
                disabled={saving}
                className="h-[42px] rounded-xl bg-green px-4 text-[12.5px] font-semibold text-white transition hover:bg-green-600 disabled:opacity-60"
              >
                {saving ? "সেভ হচ্ছে…" : "সেভ"}
              </button>
            </div>
            {error && (
              <p className="mt-2 text-[12px] text-[#a8301f]">{error}</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#e7ddc9] bg-white p-4">
            <h4 className="text-[13px] font-bold text-[#2b2015]">
              স্ট্যাটাস সময়রেখা
            </h4>
            <div className="mt-3">
              <StatusTimeline
                status={order.status}
                history={order.statusHistory}
                compact
              />
            </div>
          </div>

          <button
            onClick={onRequestDelete}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#f0cfc8] bg-[#fbeceb] py-2.5 text-[12.5px] font-semibold text-[#a8301f] transition hover:bg-[#f7ddd9]"
          >
            <Trash2 size={15} /> অর্ডার ডিলিট করুন
          </button>
        </div>
      </aside>
    </div>
  );
}
