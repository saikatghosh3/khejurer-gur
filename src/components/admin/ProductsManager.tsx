"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ImageOff,
  ImagePlus,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import SearchField from "@/components/admin/SearchField";
import {
  compressImage,
  isAcceptedImage,
  uploadImage,
} from "@/lib/image-client";
import type {
  AdminProduct,
  AdminProductCounts,
} from "@/lib/products";
import type { PageMeta } from "@/lib/pagination";

const bn = (n: number) => n.toLocaleString("bn-BD");
const tk = (n: number) => `৳${n.toLocaleString("bn-BD")}`;

function cleanupUploadedImages(urls: string[]) {
  for (const url of urls) {
    fetch("/api/admin/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      keepalive: true,
    }).catch(() => undefined);
  }
}

const fieldClass =
  "h-[44px] w-full rounded-xl border border-[#e3d7bf] bg-[#fffdf8] px-3.5 text-[13.5px] text-ink outline-none transition placeholder:text-[#b3a892] focus:border-green focus:ring-4 focus:ring-green/10";
const labelClass =
  "mb-1.5 block text-[11.5px] font-semibold tracking-wide text-[#5a4a34]";

type FormState = {
  name: string;
  price: string;
  oldPrice: string;
  description: string;
  unit: string;
  image: string;
  stock: string;
  active: boolean;
};

const emptyForm: FormState = {
  name: "",
  price: "",
  oldPrice: "",
  description: "",
  unit: "১ কেজি",
  image: "",
  stock: "0",
  active: true,
};

function toForm(product: AdminProduct): FormState {
  return {
    name: product.name,
    price: String(product.price),
    oldPrice: product.oldPrice ? String(product.oldPrice) : "",
    description: product.description,
    unit: product.unit,
    image: product.image,
    stock: String(product.stock),
    active: product.active,
  };
}

function toPayload(form: FormState) {
  return {
    name: form.name,
    price: Number(form.price),
    oldPrice: form.oldPrice === "" ? undefined : Number(form.oldPrice),
    description: form.description,
    unit: form.unit,
    image: form.image,
    stock: Number(form.stock),
    active: form.active,
  };
}

export default function ProductsManager({
  initial,
  counts,
  meta,
  query,
}: {
  initial: AdminProduct[];
  counts: AdminProductCounts;
  meta: PageMeta;
  query: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminProduct | null>(null);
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

  const handleSaved = (product: AdminProduct, message: string) => {
    setItems((previous) => {
      const index = previous.findIndex((item) => item._id === product._id);
      if (index === -1) {
        return [...previous, product].sort((a, b) => a.id - b.id);
      }
      const next = [...previous];
      next[index] = product;
      return next;
    });
    setEditing(null);
    setNotice({ type: "ok", text: message });
    router.refresh();
  };

  const toggleActive = async (product: AdminProduct) => {
    setBusyId(product._id);
    try {
      const response = await fetch(`/api/admin/products/${product._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          toPayload({ ...toForm(product), active: !product.active }),
        ),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "আপডেট করা যায়নি।");
      }
      if (data?.product) {
        const updated = data.product as AdminProduct;
        setItems((previous) =>
          previous.map((item) =>
            item._id === updated._id ? updated : item,
          ),
        );
        setNotice({
          type: "ok",
          text: updated.active
            ? "প্রোডাক্ট সক্রিয় করা হয়েছে।"
            : "প্রোডাক্ট নিষ্ক্রিয় করা হয়েছে।",
        });
        router.refresh();
      }
    } catch (error) {
      setNotice({
        type: "err",
        text: error instanceof Error ? error.message : "আপডেট করা যায়নি।",
      });
    } finally {
      setBusyId(null);
    }
  };

  const removeProduct = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const response = await fetch(
        `/api/admin/products/${confirmDelete._id}`,
        { method: "DELETE" },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "মুছে ফেলা যায়নি।");
      }
      setItems((previous) =>
        previous.filter((item) => item._id !== confirmDelete._id),
      );
      setNotice({ type: "ok", text: "প্রোডাক্ট মুছে ফেলা হয়েছে।" });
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] font-bold leading-tight text-[#2b2015]">
            প্রোডাক্ট
          </h2>
          <p className="mt-1 text-[13px] text-[#8a7a62]">
            মোট {bn(counts.total)}টি প্রোডাক্ট · {bn(counts.active)}টি সক্রিয়
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-2 rounded-full bg-green px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_10px_20px_rgba(23,76,39,.18)] transition hover:-translate-y-0.5 hover:bg-green-600"
        >
          <Plus size={16} /> নতুন প্রোডাক্ট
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

      <div className="rounded-2xl border border-[#e7ddc9] bg-white shadow-[0_10px_30px_rgba(90,60,20,.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e9db] p-4">
          <SearchField
            value={query}
            placeholder="প্রোডাক্ট খুঁজুন…"
            className="w-full max-w-[300px]"
          />
          <span className="text-[11.5px] text-[#9a8b74]">
            {query
              ? `${bn(meta.total)}টি ফলাফল`
              : `${bn(counts.total)}টি প্রোডাক্ট`}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <ImageOff size={28} className="text-[#b6a685]" />
            <p className="mt-2 text-[13px] font-medium text-[#8a7a62]">
              কোনো প্রোডাক্ট পাওয়া যায়নি
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[12.5px]">
              <thead>
                <tr className="text-[10px] uppercase tracking-[1px] text-[#a1937c]">
                  <th className="px-4 py-3 font-semibold">প্রোডাক্ট</th>
                  <th className="px-4 py-3 font-semibold">দাম</th>
                  <th className="px-4 py-3 font-semibold">স্টক</th>
                  <th className="px-4 py-3 font-semibold">স্ট্যাটাস</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    অ্যাকশন
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((product) => (
                  <tr
                    key={product._id}
                    className="border-t border-[#f0e9db] align-middle hover:bg-[#fbf7ee]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#eee4d2] bg-[#fbf7ee]">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            unoptimized
                            sizes="44px"
                            className="object-contain p-0.5"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#3b2f22]">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-[#9a8b74]">
                            {product.unit}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#3b2f22]">
                        {tk(product.price)}
                      </div>
                      {product.oldPrice && (
                        <div className="text-[11px] text-[#a1937c] line-through">
                          {tk(product.oldPrice)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${
                          product.stock <= 10
                            ? "text-[#b84838]"
                            : "text-[#3b2f22]"
                        }`}
                      >
                        {bn(product.stock)}
                      </span>
                      {product.stock <= 10 && (
                        <span className="ml-1 text-[10.5px] text-[#b84838]">
                          কম
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${
                          product.active
                            ? "border-[#c8e3c2] bg-[#e9f4e6] text-[#2f6b2f]"
                            : "border-[#e6dfd0] bg-[#f4f0e7] text-[#8a7a62]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            product.active ? "bg-[#3f8a3f]" : "bg-[#a1937c]"
                          }`}
                        />
                        {product.active ? "সক্রিয়" : "নিষ্ক্রিয়"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => toggleActive(product)}
                          disabled={busyId === product._id}
                          title={
                            product.active
                              ? "নিষ্ক্রিয় করুন"
                              : "সক্রিয় করুন"
                          }
                          className={`grid h-8 w-8 place-items-center rounded-lg transition disabled:opacity-50 ${
                            product.active
                              ? "text-[#2f6b2f] hover:bg-[#e9f4e6]"
                              : "text-[#8a7a62] hover:bg-[#f4f0e7]"
                          }`}
                        >
                          <Power size={15} />
                        </button>
                        <button
                          onClick={() => setEditing(product)}
                          title="এডিট করুন"
                          className="grid h-8 w-8 place-items-center rounded-lg text-[#2b5590] transition hover:bg-[#e8f0fb]"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(product)}
                          title="ডিলিট করুন"
                          className="grid h-8 w-8 place-items-center rounded-lg text-[#a8301f] transition hover:bg-[#fbeceb]"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/products"
          params={{ q: query || undefined }}
          meta={meta}
        />
      </div>

      {editing && (
        <ProductModal
          product={editing === "new" ? null : editing}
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
              প্রোডাক্ট মুছে ফেলবেন?
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8a7a62]">
              <b className="text-[#5a4a34]">{confirmDelete.name}</b> স্থায়ীভাবে
              মুছে যাবে। এই কাজটি ফিরিয়ে আনা যাবে না।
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
                onClick={removeProduct}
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

function ProductModal({
  product,
  onClose,
  onSaved,
}: {
  product: AdminProduct | null;
  onClose: () => void;
  onSaved: (product: AdminProduct, message: string) => void;
}) {
  const [form, setForm] = useState<FormState>(
    product ? toForm(product) : emptyForm,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [localPreview, setLocalPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const uploadedRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (uploadedRef.current.length > 0) {
        cleanupUploadedImages(uploadedRef.current);
        uploadedRef.current = [];
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError("");

    if (!isAcceptedImage(file)) {
      setUploadError("শুধু JPG, PNG, WebP বা AVIF ছবি নির্বাচন করুন।");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);
    setUploading(true);
    setUploadPercent(0);

    try {
      const prepared = await compressImage(file);
      const media = await uploadImage(
        prepared,
        setUploadPercent,
        controller.signal,
      );
      uploadedRef.current.push(media.url);
      update("image", media.url);
      setLocalPreview("");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setLocalPreview("");
      setUploadError(
        err instanceof Error ? err.message : "ছবি আপলোড করা যায়নি।",
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setUploading(false);
      }
    }
  };

  const removeImage = () => {
    abortRef.current?.abort();
    if (form.image && uploadedRef.current.includes(form.image)) {
      uploadedRef.current = uploadedRef.current.filter(
        (url) => url !== form.image,
      );
      cleanupUploadedImages([form.image]);
    }
    setLocalPreview("");
    setUploading(false);
    setUploadPercent(0);
    setUploadError("");
    update("image", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (uploading) {
      setError("ছবি আপলোড শেষ হওয়া পর্যন্ত অপেক্ষা করুন।");
      return;
    }
    if (!form.image.trim()) {
      setError("প্রোডাক্টের ছবি আপলোড করুন অথবা ছবির লিংক দিন।");
      return;
    }
    setError("");
    setSaving(true);

    try {
      const response = await fetch(
        product
          ? `/api/admin/products/${product._id}`
          : "/api/admin/products",
        {
          method: product ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayload(form)),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "সংরক্ষণ করা যায়নি।");
      }
      const saved = data.product as AdminProduct;
      const extras = uploadedRef.current.filter(
        (url) => url !== saved.image,
      );
      if (extras.length > 0) cleanupUploadedImages(extras);
      uploadedRef.current = [];
      onSaved(
        saved,
        product ? "প্রোডাক্ট আপডেট হয়েছে।" : "নতুন প্রোডাক্ট যোগ হয়েছে।",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "সংরক্ষণ করা যায়নি।",
      );
      setSaving(false);
    }
  };

  const previewSrc = localPreview || form.image;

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
        className="my-auto w-full max-w-[560px] animate-product-in rounded-2xl border border-[#e7ddc9] bg-white shadow-[0_24px_60px_rgba(20,40,20,.25)]"
      >
        <div className="flex items-center justify-between border-b border-[#f0e9db] px-6 py-4">
          <div>
            <h3 className="text-[17px] font-bold text-[#2b2015]">
              {product ? "প্রোডাক্ট এডিট" : "নতুন প্রোডাক্ট"}
            </h3>
            <p className="mt-0.5 text-[11.5px] text-[#9a8b74]">
              তথ্য দিয়ে সংরক্ষণ করুন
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

        <div className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5">
          <label className="block">
            <span className={labelClass}>প্রোডাক্টের নাম *</span>
            <input
              required
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="যেমন: নলেন গুড়"
              className={fieldClass}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={labelClass}>দাম (৳) *</span>
              <input
                required
                type="number"
                min={0}
                step={1}
                value={form.price}
                onChange={(event) => update("price", event.target.value)}
                placeholder="450"
                className={fieldClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>আগের দাম (৳)</span>
              <input
                type="number"
                min={0}
                step={1}
                value={form.oldPrice}
                onChange={(event) => update("oldPrice", event.target.value)}
                placeholder="ঐচ্ছিক"
                className={fieldClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={labelClass}>ইউনিট</span>
              <input
                value={form.unit}
                onChange={(event) => update("unit", event.target.value)}
                placeholder="১ কেজি"
                className={fieldClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>স্টক</span>
              <input
                type="number"
                min={0}
                step={1}
                value={form.stock}
                onChange={(event) => update("stock", event.target.value)}
                className={fieldClass}
              />
            </label>
          </div>

          <label className="block">
            <span className={labelClass}>বিবরণ</span>
            <textarea
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="প্রোডাক্টের সংক্ষিপ্ত বিবরণ"
              className="min-h-[72px] w-full resize-y rounded-xl border border-[#e3d7bf] bg-[#fffdf8] px-3.5 py-2.5 text-[13.5px] text-ink outline-none transition placeholder:text-[#b3a892] focus:border-green focus:ring-4 focus:ring-green/10"
            />
          </label>

          <div>
            <span className={labelClass}>প্রোডাক্টের ছবি *</span>
            <div
              onDragEnter={(event) => {
                event.preventDefault();
                if (!uploading) setDragging(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (!uploading) setDragging(true);
              }}
              onDragLeave={(event) => {
                if (
                  event.relatedTarget instanceof Node &&
                  event.currentTarget.contains(event.relatedTarget)
                ) {
                  return;
                }
                setDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                if (!uploading) handleFile(event.dataTransfer.files?.[0]);
              }}
              className={`rounded-xl border-2 border-dashed p-3.5 transition ${
                dragging
                  ? "border-green bg-[#eef7ec]"
                  : "border-[#ddd0b7] bg-[#fbf7ee]"
              }`}
            >
              {previewSrc ? (
                <div className="flex items-center gap-3">
                  <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl border border-[#eee4d2] bg-white">
                    <Image
                      src={previewSrc}
                      alt="ছবির প্রিভিউ"
                      fill
                      unoptimized
                      sizes="76px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold text-[#3b2f22]">
                      {uploading
                        ? `ছবি আপলোড হচ্ছে… ${bn(uploadPercent)}%`
                        : "ছবি প্রস্তুত"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9a8b74]">
                      JPG, PNG, WebP বা AVIF · সর্বোচ্চ ৬ MB
                    </p>
                    {uploading ? (
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e8dfce]">
                        <div
                          className="h-full rounded-full bg-green transition-all"
                          style={{ width: `${Math.max(4, uploadPercent)}%` }}
                        />
                      </div>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-green ring-1 ring-[#e3d7bf] transition hover:bg-[#f4f8f1]"
                        >
                          <RefreshCw size={12} /> ছবি বদলান
                        </button>
                        <button
                          type="button"
                          onClick={removeImage}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#a8301f] transition hover:bg-[#fbeceb]"
                        >
                          <Trash2 size={12} /> সরান
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center py-4 text-center"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-[#eef4e9] text-green">
                    <ImagePlus size={20} />
                  </span>
                  <span className="mt-2 text-[12.5px] font-semibold text-green">
                    ছবি আপলোড করুন
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#9a8b74]">
                    ক্লিক করুন অথবা ছবি টেনে এখানে ছেড়ে দিন
                  </span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(event) => {
                  handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </div>
            {uploadError && (
              <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] text-[#a8301f]">
                <AlertCircle size={14} className="mt-[1px] shrink-0" />
                {uploadError}
              </p>
            )}
          </div>

          <details className="rounded-xl border border-[#eee4d2] bg-[#fbf7ee]">
            <summary className="cursor-pointer list-none px-3.5 py-2.5 text-[11.5px] font-semibold text-[#6b5c45]">
              অথবা ছবির লিংক ব্যবহার করুন
            </summary>
            <div className="px-3.5 pb-3.5">
              <input
                type="text"
                value={form.image}
                onChange={(event) => update("image", event.target.value)}
                placeholder="https://…"
                className={fieldClass}
              />
              <p className="mt-1.5 text-[10.5px] text-[#a1937c]">
                https:// দিয়ে শুরু হওয়া সরাসরি ছবির লিংক
              </p>
            </div>
          </details>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#eee4d2] bg-[#fbf7ee] px-3.5 py-2.5">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => update("active", event.target.checked)}
              className="h-4 w-4 accent-[#174c27]"
            />
            <span className="text-[12.5px] font-medium text-[#4a3a26]">
              ওয়েবসাইটে সক্রিয় রাখুন
            </span>
          </label>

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
            disabled={saving || uploading}
            className="h-[44px] flex-1 rounded-xl bg-green text-[12.5px] font-semibold text-white transition hover:bg-green-600 disabled:opacity-60"
          >
            {uploading
              ? "ছবি আপলোড হচ্ছে…"
              : saving
                ? "সংরক্ষণ হচ্ছে…"
                : product
                  ? "আপডেট করুন"
                  : "প্রোডাক্ট যোগ করুন"}
          </button>
        </div>
      </form>
    </div>
  );
}
