import type { Area } from "@/types/api";

/** The most areas the API returns in one page. */
export const AREAS_PER_PAGE = 100;
/** A stop for a wrong `total`, far above the real number of areas. */
const MAX_PAGES = 50;

export interface AllAreas {
  items: Area[];
  total: number;
  /** False when some areas are missing, e.g. a short cached answer. */
  complete: boolean;
}

type AreaPage = { items?: Area[]; total?: number } | null | undefined;

/**
 * Reads every page of GET /v1/areas. The API sends at most 100 areas at a time
 * and there are more than that, so the first page alone hides every area that
 * sorts after it (Mirpur, Rampura, Uttara...).
 */
export async function collectAreas(getPage: (page: number) => Promise<AreaPage>): Promise<AllAreas> {
  const first = await getPage(1);
  const total = first?.total ?? first?.items?.length ?? 0;
  const pageCount = Math.min(Math.ceil(total / AREAS_PER_PAGE), MAX_PAGES);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => getPage(index + 2)),
  );
  // An area added between two requests moves the others along, so one can come back twice.
  const byId = new Map<string, Area>();
  for (const page of [first, ...rest]) for (const area of page?.items ?? []) byId.set(area.id, area);
  const items = [...byId.values()];
  return { items, total, complete: items.length >= total };
}
