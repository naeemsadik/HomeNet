import type { SupportedLanguage } from "@/i18n/types";
import type { Area } from "@/types/api";

/** The most areas the API returns in one page. */
export const AREAS_PER_PAGE = 100;
/** A stop for a wrong `total`, far above the real number of areas. */
const MAX_PAGES = 50;
/** Maximum concurrent page fetches when collecting the full area catalog. */
export const AREAS_MAX_CONCURRENCY = 4;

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
 *
 * Fetches page 1 first, then remaining pages with bounded concurrency (max 4).
 * Rejects atomically if any page fails so partial results are never cached.
 */
export async function collectAreas(getPage: (page: number) => Promise<AreaPage>): Promise<AllAreas> {
  const first = await getPage(1);
  const rawTotal = first?.total;
  const total =
    typeof rawTotal === "number" && Number.isFinite(rawTotal) && rawTotal >= 0
      ? rawTotal
      : first?.items?.length ?? 0;
  const pageCount = Math.min(Math.ceil(total / AREAS_PER_PAGE), MAX_PAGES);

  const pages: AreaPage[] = [first];
  if (pageCount > 1) {
    const remainingPages = Array.from({ length: pageCount - 1 }, (_, index) => index + 2);
    const results: AreaPage[] = new Array(remainingPages.length);
    let cursor = 0;

    const worker = async () => {
      while (cursor < remainingPages.length) {
        const idx = cursor++;
        results[idx] = await getPage(remainingPages[idx]);
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(AREAS_MAX_CONCURRENCY, remainingPages.length) }, worker),
    );
    pages.push(...results);
  }

  // An area added between two requests moves the others along, so one can come back twice.
  const byId = new Map<string, Area>();
  for (const page of pages) for (const area of page?.items ?? []) byId.set(area.id, area);
  const items = [...byId.values()];
  return { items, total, complete: items.length >= total };
}

/**
 * Returns the localized display name for an area (`name_bn` when Bangla is active
 * and non-empty, otherwise `name`).
 */
export function areaDisplayName(
  area: Pick<Area, "name" | "name_bn">,
  language: SupportedLanguage = "en",
): string {
  if (language === "bn" && typeof area.name_bn === "string") {
    const bn = area.name_bn.trim();
    if (bn.length > 0) return bn;
  }
  return area.name;
}

/**
 * Returns `"Child, Parent"` using an O(1) `areasById` lookup when the area has a
 * distinct parent area, or just `areaDisplayName(area, language)` otherwise.
 */
export function areaDisplayLabel(
  area: Pick<Area, "id" | "name" | "name_bn" | "parent_area_id">,
  areasById: ReadonlyMap<string, Area>,
  language: SupportedLanguage = "en",
): string {
  const childLabel = areaDisplayName(area, language);
  if (!area.parent_area_id) return childLabel;
  const parent = areasById.get(area.parent_area_id);
  if (!parent) return childLabel;
  const parentLabel = areaDisplayName(parent, language);
  if (!parentLabel || parentLabel.trim().toLowerCase() === childLabel.trim().toLowerCase()) {
    return childLabel;
  }
  return `${childLabel}, ${parentLabel}`;
}
