import { SEO_AREAS } from "@/content/areas";

/**
 * Which area pages had listings when the site was built, for the homepage's
 * "Browse by type and area" links.
 *
 * The counts are the ones each area page was rendered with (areaStaticParams
 * records them), and the same counts decide whether that page is exported
 * noindex and whether scripts/generate-sitemap.mjs lists it. So the homepage
 * links only to area pages Google can index. An area whose count the build
 * could not fetch is left out here; check-seo fails the build if the homepage
 * ever links an area page the sitemap does not list.
 */
export type HubArea = { intent: "buy" | "rent"; slug: string; href: string; count: number };

const AREA_SLUGS = new Set(SEO_AREAS.map((area) => area.slug));
const totals = new Map<string, HubArea>();

export function recordAreaTotal(intent: HubArea["intent"], slug: string, total: number | null | undefined): void {
  const key = `${intent}/${slug}`;
  if (!AREA_SLUGS.has(slug) || !total || total <= 0) {
    totals.delete(key);
    return;
  }
  totals.set(key, { intent, slug, href: `/${key}`, count: total });
}

export function hubAreas(): HubArea[] {
  return [...totals.values()].sort((a, b) => b.count - a.count || a.href.localeCompare(b.href));
}

/** For tests. */
export function resetHubAreas(): void {
  totals.clear();
}
