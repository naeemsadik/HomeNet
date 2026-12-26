import areaBenchmarkData from "../data/areaBenchmarks.json";
import { placesNearArea, type NearbyPlace } from "../data/areaPlaces";
import { canonicalArea } from "../pipeline/areaKey";

/**
 * What can honestly be said about why an area costs what it does: where its flats
 * stand against the other areas' flats, from the same asking prices the estimate
 * uses, and the well-known places near it. No trend: the file holds one moment.
 */
export interface AreaInsight {
  /** Flats, Taka per sqft: the middle asking price and the middle half. */
  price: { median: number; p25: number; p75: number; listings: number } | null;
  /** The area's middle price against the typical area's, in whole percent. */
  vsTypicalPct: number | null;
  typical: number | null;
  /** 1 is the dearest of `of` areas that have at least a thin sample. */
  rank: { position: number; of: number } | null;
  places: NearbyPlace[];
}

interface SaleStats {
  n: number;
  median: number;
  p25: number;
  p75: number;
  status: "ok" | "thin" | "insufficient";
}

interface InsightFile {
  areas: Record<string, { sale?: SaleStats }>;
  typical?: { sale?: number };
}

export function getAreaInsight(
  areaName: string,
  data: InsightFile = areaBenchmarkData as unknown as InsightFile,
): AreaInsight {
  const key = canonicalArea(areaName);
  const places = key ? placesNearArea(key) : [];
  const typical = data.typical?.sale ?? null;
  const own = key ? data.areas[key]?.sale : undefined;
  if (!own || own.status === "insufficient") {
    return { price: null, vsTypicalPct: null, typical, rank: null, places };
  }

  const medians = Object.values(data.areas).flatMap(({ sale }) =>
    sale && sale.status !== "insufficient" ? [sale.median] : [],
  );
  return {
    price: { median: own.median, p25: own.p25, p75: own.p75, listings: own.n },
    vsTypicalPct: typical ? Math.round((own.median / typical - 1) * 100) : null,
    typical,
    rank: { position: medians.filter((m) => m > own.median).length + 1, of: medians.length },
    places,
  };
}
