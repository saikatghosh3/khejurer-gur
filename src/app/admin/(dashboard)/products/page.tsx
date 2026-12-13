import type { Metadata } from "next";
import ProductsManager from "@/components/admin/ProductsManager";
import { getAdminProductsPage } from "@/lib/products";
import {
  getStringParam,
  PAGE_SIZES,
  parsePage,
} from "@/lib/pagination";

export const metadata: Metadata = { title: "প্রোডাক্ট" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = getStringParam(params, "q").trim().slice(0, 80);

  const result = await getAdminProductsPage({
    page: parsePage(getStringParam(params, "page")),
    pageSize: PAGE_SIZES.products,
    query,
  });

  return (
    <ProductsManager
      initial={result.items}
      counts={result.counts}
      meta={result.meta}
      query={query}
    />
  );
}
