import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InvoiceView from "@/components/invoice/InvoiceView";
import { getOrderByCode, type PublicOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ইনভয়েস | নবান্ন গুড়",
  robots: { index: false, follow: false },
};

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { code } = await params;
  const query = await searchParams;
  const phone = typeof query.phone === "string" ? query.phone : "";

  let order: PublicOrder | null = null;
  try {
    order = await getOrderByCode(code ?? "", phone);
  } catch (error) {
    console.error("invoice page failed:", error);
  }

  if (!order) notFound();

  return <InvoiceView order={order} />;
}
