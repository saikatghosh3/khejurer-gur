import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  Printer,
  ReceiptText,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import StatusTimeline from "@/components/tracking/StatusTimeline";
import {
  STORE_CONTACT,
  ORDER_STATUS_LABEL,
  type OrderStatus,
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

const HERO: Record<
  OrderStatus,
  { gradient: string; Icon: LucideIcon; hint: string }
> = {
  pending: {
    gradient: "from-[#7d5320] via-[#6b4318] to-[#4a2a12]",
    Icon: Clock,
    hint: "আপনার অর্ডারটি আমরা পেয়েছি। শীঘ্রই ফোনে নিশ্চিত করা হবে।",
  },
  confirmed: {
    gradient: "from-[#1f5a33] via-[#174c27] to-[#0f3519]",
    Icon: CheckCircle2,
    hint: "অর্ডার নিশ্চিত হয়েছে। এখন প্যাকিং ও প্রস্তুতির কাজ চলছে।",
  },
  shipped: {
    gradient: "from-[#1f4b74] via-[#1b3f63] to-[#12293f]",
    Icon: Truck,
    hint: "আপনার অর্ডারটি ডেলিভারির জন্য রওনা দিয়েছে।",
  },
  delivered: {
    gradient: "from-[#2f6b2f] via-[#256126] to-[#174c27]",
    Icon: CheckCircle2,
    hint: "পণ্য আপনার হাতে পৌঁছে গেছে। আমাদের সাথে থাকার জন্য ধন্যবাদ!",
  },
  cancelled: {
    gradient: "from-[#a8301f] via-[#8f281a] to-[#641a10]",
    Icon: XCircle,
    hint: "এই অর্ডারটি বাতিল করা হয়েছে। সহায়তা লাগলে আমাদের সাথে যোগাযোগ করুন।",
  },
};

export default function TrackingView({ order }: { order: PublicOrder }) {
  const hero = HERO[order.status];
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <main className="min-h-screen bg-[#faf3e6] pb-16">
      <div className="mx-auto w-[min(1080px,calc(100%-32px))] pt-8 max-md:w-[calc(100%-24px)] max-md:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#7d6a5c] transition hover:text-green"
          >
            <ArrowLeft size={15} /> হোমে ফিরুন
          </Link>
          <Link
            href="/track"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d6c0] bg-white px-3.5 py-2 text-[12px] font-semibold text-green transition hover:bg-[#f1e9d8]"
          >
            <Search size={14} /> অন্য অর্ডার ট্র্যাক করুন
          </Link>
        </div>

        {/* Status hero */}
        <section
          className={`relative mt-4 overflow-hidden rounded-[22px] bg-gradient-to-br ${hero.gradient} px-6 py-7 text-white shadow-[0_24px_50px_rgba(60,40,20,.24)] max-md:px-5 max-md:py-6`}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-16 left-10 h-40 w-40 rounded-full bg-black/10 blur-2xl"
          />

          <div className="relative flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[2.5px] text-white/70">
                <Package size={13} /> অর্ডার ট্র্যাকিং
              </p>
              <h1 className="mt-2 text-[26px] font-bold leading-tight max-md:text-[22px]">
                {ORDER_STATUS_LABEL[order.status]}
              </h1>
              <p className="mt-2 max-w-[440px] text-[12.5px] leading-relaxed text-white/80">
                {hero.hint}
              </p>
            </div>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm">
              <hero.Icon size={26} />
            </span>
          </div>

          <div className="relative mt-6 flex flex-wrap gap-2.5">
            <Meta label="অর্ডার নম্বর" value={order.orderNumber} />
            <Meta label="ট্র্যাকিং কোড" value={order.trackingCode} mono />
            <Meta
              label="অর্ডারের সময়"
              value={dateFormatter.format(new Date(order.createdAt))}
            />
          </div>
        </section>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Timeline */}
          <section className="rounded-[18px] border border-[#e7ddc9] bg-white p-5 shadow-[0_14px_36px_rgba(90,60,20,.06)] max-md:p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-[#2b2015]">
                  অর্ডারের অগ্রগতি
                </h2>
                <p className="mt-0.5 text-[11.5px] text-[#9a8b74]">
                  প্রতিটি ধাপে আপনার অর্ডার কোথায় আছে দেখুন।
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            <div className="mt-5 rounded-2xl bg-[#fbf7ee] p-4 max-md:p-3.5">
              <StatusTimeline
                status={order.status}
                history={order.statusHistory}
              />
            </div>
          </section>

          <div className="space-y-5">
            {/* Items + totals */}
            <section className="rounded-[18px] border border-[#e7ddc9] bg-white p-5 shadow-[0_14px_36px_rgba(90,60,20,.06)] max-md:p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-[#2b2015]">
                  অর্ডারের বিবরণ
                </h2>
                <span className="rounded-full bg-[#f1e9d8] px-2.5 py-1 text-[10.5px] font-semibold text-[#8a5a24]">
                  {bn(itemCount)} আইটেম
                </span>
              </div>

              <div className="mt-3.5 space-y-3">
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
                <Row label="সাবটোটাল" value={tk(order.subtotal)} />
                <Row
                  label="ডেলিভারি"
                  value={order.delivery === 0 ? "ফ্রি" : tk(order.delivery)}
                />
                <div className="flex justify-between border-t border-[#f0e9db] pt-2 text-[15px] font-bold text-[#2b2015]">
                  <span>সর্বমোট</span>
                  <span className="text-green">{tk(order.total)}</span>
                </div>
              </div>

              <p className="mt-3 rounded-lg bg-[#fdf0dc] px-3 py-2 text-[11px] leading-relaxed text-[#7a4a2a]">
                <b className="text-[#5a1a10]">ক্যাশ অন ডেলিভারি</b> — পণ্য হাতে
                পেয়ে মূল্য পরিশোধ করুন।
              </p>
            </section>

            {/* Delivery */}
            <section className="rounded-[18px] border border-[#e7ddc9] bg-white p-5 shadow-[0_14px_36px_rgba(90,60,20,.06)] max-md:p-4">
              <h2 className="text-[15px] font-bold text-[#2b2015]">
                ডেলিভারি তথ্য
              </h2>
              <p className="mt-2.5 text-[13px] font-semibold text-[#3b2f22]">
                {order.customer.name}
              </p>
              <a
                href={`tel:${order.customer.phone}`}
                className="mt-1 flex items-center gap-1.5 text-[12.5px] text-green hover:underline"
              >
                <Phone size={13} /> {order.customer.phone}
              </a>
              <p className="mt-1.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#7d705d]">
                <MapPin size={13} className="mt-[2px] shrink-0" />
                {order.customer.address}
              </p>

              {order.note && (
                <p className="mt-3 rounded-lg bg-[#fbf7ee] px-3 py-2 text-[11.5px] leading-relaxed text-[#7d705d]">
                  <b className="text-[#3b2f22]">নোট:</b> {order.note}
                </p>
              )}
            </section>

            {/* Actions */}
            <section className="rounded-[18px] border border-[#e7ddc9] bg-[#fbf7ee] p-4">
              <div className="flex flex-col gap-2.5">
                <Link
                  href={`/invoice/${order.trackingCode}`}
                  className="flex items-center justify-center gap-2 rounded-xl bg-green py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-green-600"
                >
                  <ReceiptText size={15} /> ইনভয়েস দেখুন ও প্রিন্ট করুন
                </Link>
                <a
                  href={STORE_CONTACT.phoneHref}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#e2d6c0] bg-white py-2.5 text-[12.5px] font-semibold text-[#6b5c45] transition hover:bg-[#f7f2e7]"
                >
                  <Phone size={15} /> সহায়তা: {STORE_CONTACT.phone}
                </a>
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-[#9a8b74]">
                <Printer size={12} className="mt-[1px] shrink-0" />
                ইনভয়েস পেজ থেকে ব্রাউজারের প্রিন্ট অপশন দিয়ে PDF সেভ করতে
                পারবেন।
              </p>
            </section>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11.5px] text-[#9a8b74]">
          <span>অর্ডার নিয়ে প্রশ্ন আছে?</span>
          <a
            href={STORE_CONTACT.phoneHref}
            className="inline-flex items-center gap-1 font-semibold text-green hover:underline"
          >
            <Phone size={12} /> {STORE_CONTACT.phone}
          </a>
          <span className="text-[#d8cbb4]">•</span>
          <a
            href={STORE_CONTACT.whatsapp}
            className="inline-flex items-center gap-1 font-semibold text-green hover:underline"
          >
            হোয়াটসঅ্যাপ <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </main>
  );
}

function Meta({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-xl bg-white/10 px-3 py-2 ring-1 ring-inset ring-white/15">
      <p className="text-[9.5px] font-semibold uppercase tracking-[1.5px] text-white/60">
        {label}
      </p>
      <p
        className={`mt-0.5 text-[12.5px] font-bold text-white ${
          mono ? "tracking-[1.5px] font-display" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="font-medium text-[#3b2f22]">{value}</span>
    </div>
  );
}
