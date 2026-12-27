import type { SearchFilters } from "./searchFilters";
import { parseSearchQuery } from "./searchQuery";

/**
 * The guide to show when a search for a kind of space comes back empty.
 * Billboards, garages and warehouses are searched for far more often than
 * owners list them, so an empty page links to the guide for that space and
 * invites the visitor to list one, instead of ending at "no results".
 */
export type SpaceGuide = { kind: "billboard" | "parking" | "commercial" | "land"; href: string };

const GUIDES: Record<SpaceGuide["kind"], string> = {
  billboard: "/guides/billboard-advertising-space-rent-dhaka",
  parking: "/guides/garage-car-parking-rent-dhaka",
  commercial: "/guides/shop-office-space-rent-dhaka",
  land: "/guides/buy-plot-land-bangladesh-checklist",
};

export function spaceGuideFor(filters: Pick<SearchFilters, "query" | "propertyType" | "purpose">): SpaceGuide | null {
  const typed = parseSearchQuery(filters.query);
  const picked = filters.propertyType && filters.propertyType !== "all" ? filters.propertyType : undefined;
  const kind =
    filters.purpose === "billboard" || typed.unlisted === "billboard"
      ? "billboard"
      : picked ?? typed.propertyType;
  if (kind === "billboard" || kind === "parking" || kind === "commercial" || kind === "land") {
    return { kind, href: GUIDES[kind] };
  }
  return null;
}
