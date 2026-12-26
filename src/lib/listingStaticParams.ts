import type { PropertyDetail } from "@/features/property/hooks/usePropertyDetail";
import { BILLBOARD_SUBTYPE } from "@/features/billboard/billboard";
import { buildTimeGet } from "@/lib/buildTimeApi";
import { BILLBOARDS_ENABLED } from "@/lib/features";
import { isMessSubtype, listingSegment } from "@/lib/listingPath";

/**
 * The live listing ids, for `generateStaticParams` in app/property/[id].tsx.
 *
 * Exporting one HTML file per listing gives every listing URL its own
 * canonical tag in the HTML Google first fetches. Without it, every listing is
 * served the same "/property/[id]" shell, with one shared title and no
 * canonical, and Search Console files them under "Duplicate without
 * user-selected canonical". A listing created after the deploy still works: it
 * falls through to the shell (vercel.json rewrite) until the next build.
 *
 * A failed API call must not fail the deploy: it returns no ids and the build
 * ships with the shell only, as before.
 */
const PAGE_SIZE = 100; // the API's maximum
const MAX_PAGES = 50; // a runaway-loop guard: 5,000 listings

type ListingItem = { id?: string; status?: string; subtype?: string | null; title?: string | null; slug?: string | null };
type ListingsPage = { data?: { items?: ListingItem[]; total?: number } };

type ListingParam = { id: string; listingId: string };

/**
 * `id` is the URL segment the page is exported at (title words and uuid, see
 * listingSegment); `listingId` is the uuid the API is asked for.
 */
export async function listingStaticParams(): Promise<ListingParam[]> {
  const listings = await liveListings();
  // The API leaves billboards for rent out of its general list; they come only when asked for.
  // A map by id, so one that is in both lists is exported once.
  if (BILLBOARDS_ENABLED) {
    const billboards = await liveListings(`&type=commercial&subtype=${BILLBOARD_SUBTYPE}&listing_type=rent`);
    for (const [listingId, param] of billboards) listings.set(listingId, param);
  }
  return [...listings.values()];
}

/** Every page of one list. A failed call gives none of that list, and leaves the other one alone. */
async function liveListings(filter = ""): Promise<Map<string, ListingParam>> {
  const listings = new Map<string, ListingParam>();
  try {
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const body = await buildTimeGet<ListingsPage>(`/v1/properties?page=${page}&limit=${PAGE_SIZE}${filter}`);
      const items = body?.data?.items;
      if (!Array.isArray(items)) throw new Error("API response has no data.items list");
      for (const item of items) {
        // A mess listing is not a /property page (it lives at /mess/:id), so it is not exported here.
        if (isMessSubtype(item?.subtype)) continue;
        if (item?.id && (item.status === undefined || item.status === "active")) {
          const listingId = String(item.id);
          listings.set(listingId, { id: listingSegment({ ...item, id: listingId }), listingId });
        }
      }
      if (items.length < PAGE_SIZE || listings.size >= (body.data?.total ?? 0)) break;
    }
  } catch (error) {
    console.warn(`WARNING: ${filter ? "billboard" : "listing"} pages not pre-rendered: ${(error as Error).message}`);
    return new Map();
  }
  return listings;
}

/**
 * One listing as the build saw it, for generateStaticParams in
 * app/property/[id].tsx. The page renders it into the exported HTML (title,
 * price, photos, text and structured data), so crawlers and link previews that
 * do not run JavaScript see the listing rather than a spinner.
 *
 * The snapshot is published inside the page, so the owner's phone and WhatsApp
 * numbers and sign-in identities are left out: the browser fetches them when
 * the page loads, as before. Null when the API fails: the page then exports as the
 * loading state, which is noindex, and the sitemap leaves it out.
 */
export async function listingSnapshot(id: string): Promise<PropertyDetail | null> {
  try {
    const body = await buildTimeGet<{ data?: PropertyDetail & { phone?: unknown } }>(
      `/v1/properties/${encodeURIComponent(id)}`,
    );
    const detail = body?.data;
    if (!detail?.id) throw new Error("API response has no listing");
    if (detail.status && detail.status !== "active") {
      throw new Error(`Listing ${id} has non-active status (${detail.status})`);
    }
    const { phone, whatsapp_number, ...publicDetail } = detail;
    return { ...publicDetail, user: detail.user ? { ...detail.user, auth_identities: [] } : null };
  } catch (error) {
    console.warn(`WARNING: listing ${id} exported without its content: ${(error as Error).message}`);
    return null;
  }
}
