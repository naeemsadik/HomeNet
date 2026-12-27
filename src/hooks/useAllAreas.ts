import { queryOptions, useQuery } from "@tanstack/react-query";
import { fetchAreas } from "@/services/areaApi";
import { AREAS_PER_PAGE, collectAreas, type AllAreas } from "@/lib/allAreas";
import {
  normalizeBasicAreaName,
  normalizeBdTransliteration,
  scopeAreasToCity,
} from "@/lib/areaMatcher";
import type { Area } from "@/types/api";

/**
 * Every area, shared by the whole app.
 *
 * Pickers and searches derive their lists from this one catalog with
 * filterAreas/pageAreas instead of asking the API for each city or word.
 */
async function fetchAllAreas(): Promise<AllAreas> {
  return collectAreas(async (page) =>
    (await fetchAreas(page === 1 ? { limit: AREAS_PER_PAGE } : { limit: AREAS_PER_PAGE, page })).data,
  );
}

export const allAreasQuery = queryOptions({
  queryKey: ["areas", "all"],
  queryFn: fetchAllAreas,
  staleTime: 10 * 60_000,
  // A short cached answer clears within the API's five-minute cache TTL.
  refetchInterval: (query) => (query.state.data && !query.state.data.complete ? 60_000 : false),
});

export function useAllAreas({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ ...allAreasQuery, enabled });
}

/**
 * Filters the shared all-areas catalog by city (supporting legacy null-city rows
 * and old city spellings), hierarchy level, and transliteration-normalized search.
 */
export function filterAreas(
  areas: Area[],
  { search, city, topLevelOnly = false }: { search?: string; city?: string | null; topLevelOnly?: boolean },
): Area[] {
  const scoped = city ? scopeAreasToCity(areas, city) : areas;
  const rawNeedle = search?.trim().toLowerCase() ?? "";
  const basicNeedle = normalizeBasicAreaName(search ?? "");
  const transNeedle = normalizeBdTransliteration(search ?? "");

  return scoped.filter((area) => {
    if (topLevelOnly && area.parent_area_id) return false;
    if (!rawNeedle) return true;

    const labels = [area.name, ...(area.name_bn ? [area.name_bn] : []), ...(area.aliases ?? [])];
    return labels.some((label) => {
      const lower = label.toLowerCase();
      if (lower.includes(rawNeedle)) return true;
      if (basicNeedle && normalizeBasicAreaName(label).includes(basicNeedle)) return true;
      return Boolean(transNeedle && normalizeBdTransliteration(label).includes(transNeedle));
    });
  });
}

export function pageAreas(areas: Area[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(areas.length / pageSize));
  return {
    items: areas.slice((page - 1) * pageSize, page * pageSize),
    total: areas.length,
    total_pages: totalPages,
  };
}
