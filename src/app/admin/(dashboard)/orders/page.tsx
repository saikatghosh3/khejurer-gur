import type { Metadata } from "next";
import OrdersManager from "@/components/admin/OrdersManager";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import {
  getAdminOrdersPage,
  type OrderStatusFilter,
} from "@/lib/orders";
import {
  getStringParam,
  PAGE_SIZES,
  parsePage,
} from "@/lib/pagination";

export const metadata: Metadata = { title: "অর্ডার" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = getStringParam(params, "q").trim().slice(0, 80);
  const rawStatus = getStringParam(params, "status");
  const status: OrderStatusFilter = ORDER_STATUSES.includes(
    rawStatus as OrderStatus,
  )
    ? (rawStatus as OrderStatus)
    : "all";

  const result = await getAdminOrdersPage({
    page: parsePage(getStringParam(params, "page")),
    pageSize: PAGE_SIZES.orders,
    status,
    query,
  });

  return (
    <OrdersManager
      initial={result.items}
      counts={result.counts}
      meta={result.meta}
      query={query}
      status={status}
    />
  );
}
