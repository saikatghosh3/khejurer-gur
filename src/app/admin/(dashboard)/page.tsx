import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Package,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import { ORDER_STATUSES } from "@/lib/constants";
import { getDashboardStats } from "@/lib/orders";
import { getReviewSummary } from "@/lib/reviews";

export const metadata: Metadata = { title: "ড্যাশবোর্ড" };
export const dynamic = "force-dynamic";

const bn = (n: number) => n.toLocaleString("bn-BD");
const tk = (n: number) => `৳${n.toLocaleString("bn-BD")}`;

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  }).format(new Date(iso));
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
    <div className="rounded-2xl border border-[#e7ddc9] bg-white p-5 shadow-[0_10px_30px_rgba(90,60,20,.05)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#8a7a62]">{label}</p>
          <p className="mt-2 truncate font-display text-[26px] font-bold leading-none text-[#2b2015]">
            {value}
          </p>
        </div>
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconClass}`}
        >
          <Icon size={19} />
        </span>
      </div>
      <p className="mt-3 text-[11.5px] text-[#9a8b74]">{hint}</p>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const [stats, reviewSummary] = await Promise.all([
    getDashboardStats(),
    getReviewSummary(),
  ]);

  const maxWeek = Math.max(
    ...stats.week.days.map((day) => day.revenue),
    1,
  );
  const maxTopQty = stats.topProducts[0]?.qty || 1;
  const paidOrders = Math.max(stats.totalOrders - stats.cancelledOrders, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] font-bold leading-tight text-[#2b2015]">
            ড্যাশবোর্ড
          </h2>
          <p className="mt-1 text-[13px] text-[#8a7a62]">
            আপনার দোকানের সর্বশেষ অবস্থা এক নজরে।
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="group inline-flex items-center gap-2 rounded-full bg-green px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_10px_20px_rgba(23,76,39,.18)] transition hover:-translate-y-0.5 hover:bg-green-600"
        >
          অর্ডার ম্যানেজ করুন
          <ArrowUpRight
            size={15}
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      </div>

      {reviewSummary.pending > 0 && (
        <Link
          href="/admin/reviews"
          className="group flex flex-wrap items-center gap-3 rounded-2xl border border-[#ecd8a5] bg-[#fdf3dd] px-4 py-3 text-[#7a5416] shadow-[0_8px_20px_rgba(145,98,26,.06)] transition hover:border-[#d7a33a] hover:bg-[#fbf0d2]"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f6e3b8] text-[#91621a]">
            <Star size={17} className="fill-current" />
          </span>
          <span className="min-w-0 flex-1 text-[12.5px] font-medium">
            <b className="font-bold">{bn(reviewSummary.pending)}টি রিভিউ</b>{" "}
            অনুমোদনের অপেক্ষায় আছে। অনুমোদন করলে ওয়েবসাইটে প্রকাশ পাবে।
          </span>
          <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#91621a]">
            দেখুন
            <ArrowUpRight
              size={14}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="মোট বিক্রয়"
          value={tk(stats.revenue)}
          hint={`${bn(paidOrders)}টি অর্ডার (বাতিল বাদে)`}
          icon={TrendingUp}
          iconClass="bg-[#e9f4e6] text-[#2f6b2f]"
        />
        <StatCard
          label="মোট অর্ডার"
          value={bn(stats.totalOrders)}
          hint={`${bn(stats.pendingOrders)}টি অপেক্ষমান`}
          icon={ShoppingBag}
          iconClass="bg-[#e8f0fb] text-[#2b5590]"
        />
        <StatCard
          label="কাস্টমার"
          value={bn(stats.customerCount)}
          hint="মোট অর্ডারকারী গ্রাহক"
          icon={Users}
          iconClass="bg-[#fdf3dd] text-[#91621a]"
        />
        <StatCard
          label="প্রোডাক্ট"
          value={bn(stats.productCount)}
          hint="ক্যাটালগে মোট প্রোডাক্ট"
          icon={Package}
          iconClass="bg-[#efeafb] text-[#5b3fa3]"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        {/* weekly sales */}
        <section className="rounded-2xl border border-[#e7ddc9] bg-white p-5 shadow-[0_10px_30px_rgba(90,60,20,.05)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-bold text-[#2b2015]">
                গত ৭ দিনের বিক্রয়
              </h3>
              <p className="mt-0.5 text-[11.5px] text-[#9a8b74]">
                {bn(stats.week.orders)}টি অর্ডার · {tk(stats.week.revenue)}
              </p>
            </div>
            <span className="rounded-full bg-[#f1e9d8] px-3 py-1 text-[10.5px] font-semibold text-[#8a5a24]">
              সাপ্তাহিক
            </span>
          </div>

          <div className="mt-6 flex h-[190px] items-end gap-2 sm:gap-3">
            {stats.week.days.map((day, index) => {
              const isToday = index === stats.week.days.length - 1;
              const height = Math.max(3, (day.revenue / maxWeek) * 100);
              return (
                <div
                  key={day.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <div className="relative flex w-full flex-1 items-end">
                    <div
                      title={`${day.label}: ${tk(day.revenue)} · ${bn(day.orders)} অর্ডার`}
                      style={{ height: `${height}%` }}
                      className={`w-full rounded-t-md transition-colors ${
                        isToday
                          ? "bg-green hover:bg-green-600"
                          : "bg-[#6f9a72]/55 hover:bg-[#4c7a56]"
                      }`}
                    />
                  </div>
                  <span
                    className={`whitespace-nowrap text-[10px] ${
                      isToday
                        ? "font-semibold text-green"
                        : "text-[#a1937c]"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* order status */}
        <section className="rounded-2xl border border-[#e7ddc9] bg-white p-5 shadow-[0_10px_30px_rgba(90,60,20,.05)]">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#2b2015]">
              অর্ডার স্ট্যাটাস
            </h3>
            <span className="text-[11.5px] text-[#9a8b74]">
              মোট {bn(stats.totalOrders)}
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {ORDER_STATUSES.map((status) => {
              const count = stats.statusCounts[status];
              const pct =
                stats.totalOrders > 0
                  ? Math.round((count / stats.totalOrders) * 100)
                  : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={status} />
                    <span className="text-[12px] font-semibold text-[#3b2f22]">
                      {bn(count)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#efe7d7]">
                    <div
                      className="h-full rounded-full bg-green/70"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-[#f7f2e7] px-3.5 py-2.5">
            <span className="text-[11.5px] text-[#8a7a62]">
              গড় অর্ডার মূল্য
            </span>
            <span className="text-[13px] font-bold text-green">
              {tk(stats.averageOrder)}
            </span>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        {/* recent orders */}
        <section className="rounded-2xl border border-[#e7ddc9] bg-white p-5 shadow-[0_10px_30px_rgba(90,60,20,.05)]">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#2b2015]">
              সাম্প্রতিক অর্ডার
            </h3>
            <Link
              href="/admin/orders"
              className="text-[11.5px] font-semibold text-green hover:underline"
            >
              সব দেখুন →
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#e2d6c0] bg-[#fbf7ee] py-10 text-center">
              <ShoppingBag size={26} className="text-[#b6a685]" />
              <p className="mt-2 text-[12.5px] font-medium text-[#8a7a62]">
                এখনো কোনো অর্ডার আসেনি
              </p>
              <Link
                href="/"
                target="_blank"
                className="mt-3 text-[11.5px] font-semibold text-green hover:underline"
              >
                ওয়েবসাইট দেখুন →
              </Link>
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[12.5px]">
                <thead>
                  <tr className="text-[10px] uppercase tracking-[1px] text-[#a1937c]">
                    <th className="pb-2 pr-3 font-semibold">অর্ডার</th>
                    <th className="pb-2 pr-3 font-semibold">কাস্টমার</th>
                    <th className="pb-2 pr-3 font-semibold">মোট</th>
                    <th className="pb-2 pr-3 font-semibold">স্ট্যাটাস</th>
                    <th className="pb-2 font-semibold">সময়</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-[#f0e9db] align-middle"
                    >
                      <td className="py-3 pr-3 font-semibold text-green">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-[#3b2f22]">
                          {order.customer.name}
                        </div>
                        <div className="text-[11px] text-[#9a8b74]">
                          {order.customer.phone}
                        </div>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-[#3b2f22]">
                        {tk(order.total)}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="whitespace-nowrap py-3 text-[11px] text-[#9a8b74]">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* top products */}
        <section className="rounded-2xl border border-[#e7ddc9] bg-white p-5 shadow-[0_10px_30px_rgba(90,60,20,.05)]">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#2b2015]">
              বেস্ট সেলিং প্রোডাক্ট
            </h3>
            <Link
              href="/admin/products"
              className="text-[11.5px] font-semibold text-green hover:underline"
            >
              ক্যাটালগ
            </Link>
          </div>

          {stats.topProducts.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#e2d6c0] bg-[#fbf7ee] py-10 text-center">
              <Package size={26} className="text-[#b6a685]" />
              <p className="mt-2 text-[12.5px] font-medium text-[#8a7a62]">
                এখনো কোনো বিক্রয় হয়নি
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {stats.topProducts.map((product, index) => (
                <div key={`${product.id}-${index}`} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f1e9d8] font-display text-[12px] font-bold text-[#8a5a24]">
                    {bn(index + 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[12.5px] font-semibold text-[#3b2f22]">
                        {product.name}
                      </p>
                      <span className="shrink-0 text-[11px] text-[#8a7a62]">
                        {bn(product.qty)} টি
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#efe7d7]">
                      <div
                        className="h-full rounded-full bg-[#c9901f]"
                        style={{
                          width: `${Math.max(6, (product.qty / maxTopQty) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="shrink-0 text-[11.5px] font-semibold text-green">
                    {tk(product.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
