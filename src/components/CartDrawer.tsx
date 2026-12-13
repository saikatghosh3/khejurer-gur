"use client";
import Image from "next/image";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import type { Product } from "@/types/product";

export default function CartDrawer({
  open,
  onClose,
  qty,
  setQty,
  products,
}: {
  open: boolean;
  onClose: () => void;
  qty: Record<number, number>;
  setQty: (id: number, n: number) => void;
  products: Product[];
}) {
  const selected = products.filter((p) => (qty[p.id] || 0) > 0);
  const total = selected.reduce((s, p) => s + p.price * (qty[p.id] || 0), 0);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex animate-fade-in justify-end bg-[#101a12]/[0.66]"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-[min(440px,100%)] animate-slide-in flex-col bg-cream-bg p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line pb-5">
          <div>
            <small className="font-display text-[10px] tracking-[2px] text-[#b18448]">FRESH FOOD</small>
            <h3 className="my-[5px] text-[23px] text-green">আপনার শপিং কার্ট</h3>
          </div>
          <button onClick={onClose} aria-label="close" className="cursor-pointer border-0 bg-transparent text-green">
            <X />
          </button>
        </div>
        {selected.length === 0 ? (
          <div className="m-auto text-center">
            <span className="text-[48px]">🛒</span>
            <h4 className="mb-[5px] mt-[15px] text-[22px] text-green">আপনার কার্ট খালি</h4>
            <p className="mb-[22px] text-[13px] text-muted">পছন্দের গুড় যোগ করে কেনাকাটা শুরু করুন।</p>
            <button className="btn btn-primary" onClick={onClose}>
              কেনাকাটা চালিয়ে যান
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto">
              {selected.map((p) => (
                <div className="flex items-center gap-[13px] border-b border-line py-[17px]" key={p.id}>
                  <div className="relative h-[75px] w-[75px] shrink-0 bg-[#faf9f5]">
                    <Image src={p.image} alt={p.name} fill sizes="70px" className="object-contain" />
                  </div>
                  <div className="flex flex-1 flex-col gap-[5px]">
                    <b className="text-green">{p.name}</b>
                    <span className="text-[13px] text-orange">৳{p.price.toLocaleString("bn-BD")}</span>
                    <div className="flex h-[34px] w-fit items-center gap-[10px] border border-line px-[7px]">
                      <button
                        onClick={() => setQty(p.id, qty[p.id] - 1)}
                        className="grid cursor-pointer place-items-center border-0 bg-transparent p-[3px] text-green"
                      >
                        <Minus size={12} />
                      </button>
                      <b className="text-[13px]">{qty[p.id].toLocaleString("bn-BD")}</b>
                      <button
                        onClick={() => setQty(p.id, qty[p.id] + 1)}
                        className="grid cursor-pointer place-items-center border-0 bg-transparent p-[3px] text-green"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <button
                    className="cursor-pointer border-0 bg-transparent text-[#a66b50]"
                    onClick={() => setQty(p.id, 0)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <div className="border-t border-line pt-[18px]">
              <div className="flex items-center justify-between gap-[15px] py-3 text-[13px] text-green">
                <span>সাবটোটাল</span>
                <strong className="font-display text-[27px] font-semibold text-orange">
                  ৳{total.toLocaleString("bn-BD")}
                </strong>
              </div>
              <a className="btn btn-primary mt-3 w-full" href="#order" onClick={onClose}>
                অর্ডার সম্পন্ন করুন ↗
              </a>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
