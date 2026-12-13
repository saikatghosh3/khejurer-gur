import type { Metadata } from "next";
import { Phone, Repeat, Users, Wallet } from "lucide-react";
import Pagination from "@/components/admin/Pagination";
import SearchField from "@/components/admin/SearchField";
import { getCustomerSummary, getCustomersPage } from "@/lib/orders";
import {
  getStringParam,
  PAGE_SIZES,
  parsePage,
} from "@/lib/pagination";

export const metadata: Metadata = { title: "কাস্টমার" };
export const dynamic = "force-dynamic";

const bn = (n: number) => n.toLocaleString("bn-BD");
const tk = (n: number) => `৳${n.toLocaleString("bn-BD")}`;

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(iso));
}

function initials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "FF"
  );
}

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = getStringParam(params, "q").trim().slice(0, 80);

  const [result, summary] = await Promise.all([
    getCustomersPage({
      page: parsePage(getStringParam(params, "page")),
      pageSize: PAGE_SIZES.customers,
      query,
    }),
    getCustomerSummary(),
  ]);
  const customers = result.items;

  const stats = [
    {
      label: "মোট কাস্টমার",
      value: bn(summary.total),
      icon: Users,
      iconClass: "bg-[#e8f0fb] text-[#2b5590]",
    },
    {
      label: "মোট বিক্রয়",
      value: tk(summary.totalSpent),
      icon: Wallet,
      iconClass: "bg-[#e9f4e6] text-[#2f6b2f]",
    },
    {
      label: "রিপিট কাস্টমার",
      value: bn(summary.repeat),
      icon: Repeat,
      iconClass: "bg-[#fdf3dd] text-[#91621a]",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] font-bold leading-tight text-[#2b2015]">
            কাস্টমার
          </h2>
          <p className="mt-1 text-[13px] text-[#8a7a62]">
            যারা অর্ডার করেছেন তাদের তালিকা ও মোট ক্রয়।
          </p>
        </div>
        <SearchField
          value={query}
          placeholder="নাম, মোবাইল বা ঠিকানা…"
          className="w-full max-w-[280px]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, iconClass }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-[#e7ddc9] bg-white p-5 shadow-[0_10px_30px_rgba(90,60,20,.05)]"
          >
            <div>
              <p className="text-[12px] font-medium text-[#8a7a62]">{label}</p>
              <p className="mt-1.5 font-display text-[23px] font-bold leading-none text-[#2b2015]">
                {value}
              </p>
            </div>
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl ${iconClass}`}
            >
              <Icon size={19} />
            </span>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#e7ddc9] bg-white shadow-[0_10px_30px_rgba(90,60,20,.05)]">
        {customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Users size={28} className="text-[#b6a685]" />
            <p className="mt-2 text-[13px] font-medium text-[#8a7a62]">
              {query ? "কোনো কাস্টমার পাওয়া যায়নি" : "এখনো কোনো কাস্টমার নেই"}
            </p>
            <p className="mt-1 text-[11.5px] text-[#a1937c]">
              {query
                ? "অন্য নাম বা মোবাইল নাম্বার দিয়ে খুঁজুন।"
                : "ওয়েবসাইট থেকে অর্ডার এলে এখানে দেখা যাবে।"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[12.5px]">
              <thead>
                <tr className="text-[10px] uppercase tracking-[1px] text-[#a1937c]">
                  <th className="px-4 py-3 font-semibold">কাস্টমার</th>
                  <th className="px-4 py-3 font-semibold">মোবাইল</th>
                  <th className="px-4 py-3 font-semibold">অর্ডার</th>
                  <th className="px-4 py-3 font-semibold">মোট ক্রয়</th>
                  <th className="px-4 py-3 font-semibold">সর্বশেষ অর্ডার</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.phone}
                    className="border-t border-[#f0e9db] align-middle hover:bg-[#fbf7ee]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f1e9d8] text-[11px] font-bold text-[#8a5a24]">
                          {initials(customer.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#3b2f22]">
                            {customer.name}
                          </p>
                          <p className="max-w-[240px] truncate text-[11px] text-[#9a8b74]">
                            {customer.address}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`tel:${customer.phone}`}
                        className="inline-flex items-center gap-1.5 text-green hover:underline"
                      >
                        <Phone size={13} /> {customer.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#f1e9d8] px-2.5 py-1 text-[11px] font-semibold text-[#8a5a24]">
                        {bn(customer.orders)}টি
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#3b2f22]">
                      {tk(customer.spent)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-[#9a8b74]">
                      {formatDate(customer.lastOrderAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          basePath="/admin/customers"
          params={{ q: query || undefined }}
          meta={result.meta}
        />
      </div>
    </div>
  );
}
