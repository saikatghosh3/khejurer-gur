export const PAGE_SIZES = {
  orders: 20,
  customers: 20,
  products: 12,
  reviews: 12,
} as const;

export type PageMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  from: number;
  to: number;
  skip: number;
};

export type QueryParams = Record<string, string | undefined>;
export type PageToken = number | "gap";

export function parsePage(value: unknown): number {
  const page = Number(value);
  if (!Number.isFinite(page)) return 1;
  return Math.max(1, Math.floor(page));
}

export function getPageMeta(
  total: number,
  requestedPage: number,
  pageSize: number,
): PageMeta {
  const size = Math.max(1, Math.floor(pageSize));
  const safeTotal = Math.max(0, Math.floor(total));
  const totalPages = Math.max(1, Math.ceil(safeTotal / size));
  const page = Math.min(parsePage(requestedPage), totalPages);
  const skip = (page - 1) * size;

  return {
    page,
    pageSize: size,
    total: safeTotal,
    totalPages,
    from: safeTotal === 0 ? 0 : skip + 1,
    to: Math.min(skip + size, safeTotal),
    skip,
  };
}

export function getStringParam(
  params: Record<string, string | string[] | undefined>,
  key: string,
): string {
  const value = params[key];
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? "";
  return "";
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildAdminHref(
  basePath: string,
  params: QueryParams,
  page?: number,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  if (page && page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function getPageTokens(page: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  if (page <= 3) {
    for (const value of [2, 3, 4]) pages.add(value);
  }
  if (page >= totalPages - 2) {
    for (const value of [totalPages - 3, totalPages - 2, totalPages - 1]) {
      pages.add(value);
    }
  }

  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  const tokens: PageToken[] = [];
  for (const value of sorted) {
    const previous = tokens[tokens.length - 1];
    if (typeof previous === "number" && value - previous > 1) {
      tokens.push("gap");
    }
    tokens.push(value);
  }
  return tokens;
}
