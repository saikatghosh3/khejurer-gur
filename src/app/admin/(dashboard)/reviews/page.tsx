import type { Metadata } from "next";
import ReviewsManager from "@/components/admin/ReviewsManager";
import {
  getAdminReviewsPage,
  REVIEW_STATUSES,
  type ReviewStatus,
  type ReviewStatusFilter,
} from "@/lib/reviews";
import {
  getStringParam,
  PAGE_SIZES,
  parsePage,
} from "@/lib/pagination";

export const metadata: Metadata = { title: "রিভিউ" };
export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = getStringParam(params, "q").trim().slice(0, 80);
  const rawStatus = getStringParam(params, "status");
  const status: ReviewStatusFilter = REVIEW_STATUSES.includes(
    rawStatus as ReviewStatus,
  )
    ? (rawStatus as ReviewStatus)
    : "all";

  const result = await getAdminReviewsPage({
    page: parsePage(getStringParam(params, "page")),
    pageSize: PAGE_SIZES.reviews,
    status,
    query,
  });

  return (
    <ReviewsManager
      initial={result.items}
      counts={result.counts}
      meta={result.meta}
      query={query}
      status={status}
    />
  );
}
