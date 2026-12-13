import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { bn } from "@/lib/constants";
import {
  buildAdminHref,
  getPageTokens,
  type PageMeta,
  type QueryParams,
} from "@/lib/pagination";

const buttonClass =
  "grid h-8 min-w-8 place-items-center rounded-lg border px-2 text-[11.5px] font-semibold transition";
const disabledClass =
  "cursor-not-allowed border-[#ece4d5] bg-[#f9f5eb] text-[#c4b7a0]";
const enabledClass =
  "border-[#e2d6c0] bg-white text-[#6b5c45] hover:border-[#cfbfa2] hover:bg-[#f7f2e7]";

export default function Pagination({
  basePath,
  params,
  meta,
}: {
  basePath: string;
  params: QueryParams;
  meta: PageMeta;
}) {
  if (meta.total === 0) return null;

  const tokens = getPageTokens(meta.page, meta.totalPages);
  const summary =
    meta.total === 1
      ? "মোট ১টি ফলাফল"
      : `মোট ${bn(meta.total)}টির মধ্যে ${bn(meta.from)}–${bn(meta.to)} দেখানো হচ্ছে`;

  return (
    <div className="flex flex-col gap-3 border-t border-[#f0e9db] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[11.5px] text-[#9a8b74]">{summary}</p>

      <nav
        aria-label="পেজিনেশন"
        className="flex items-center justify-between gap-1 sm:justify-end"
      >
        {meta.page > 1 ? (
          <Link
            href={buildAdminHref(basePath, params, meta.page - 1)}
            aria-label="আগের পেজ"
            className={`${buttonClass} ${enabledClass}`}
          >
            <ChevronLeft size={14} />
            <span className="hidden sm:inline">আগের</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${buttonClass} ${disabledClass}`}
          >
            <ChevronLeft size={14} />
            <span className="hidden sm:inline">আগের</span>
          </span>
        )}

        <span className="px-2 text-[11.5px] font-semibold text-[#7d705d] sm:hidden">
          {bn(meta.page)} / {bn(meta.totalPages)}
        </span>

        <span className="hidden items-center gap-1 sm:flex">
          {tokens.map((token, index) =>
            token === "gap" ? (
              <span
                key={`gap-${index}`}
                className="grid h-8 w-6 place-items-center text-[11.5px] text-[#b3a892]"
              >
                …
              </span>
            ) : token === meta.page ? (
              <span
                key={token}
                aria-current="page"
                className={`${buttonClass} border-green bg-green text-white shadow-[0_6px_14px_rgba(23,76,39,.18)]`}
              >
                {bn(token)}
              </span>
            ) : (
              <Link
                key={token}
                href={buildAdminHref(basePath, params, token)}
                aria-label={`পেজ ${bn(token)}`}
                className={`${buttonClass} ${enabledClass}`}
              >
                {bn(token)}
              </Link>
            ),
          )}
        </span>

        {meta.page < meta.totalPages ? (
          <Link
            href={buildAdminHref(basePath, params, meta.page + 1)}
            aria-label="পরের পেজ"
            className={`${buttonClass} ${enabledClass}`}
          >
            <span className="hidden sm:inline">পরের</span>
            <ChevronRight size={14} />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={`${buttonClass} ${disabledClass}`}
          >
            <span className="hidden sm:inline">পরের</span>
            <ChevronRight size={14} />
          </span>
        )}
      </nav>
    </div>
  );
}
