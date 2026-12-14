/**
 * What a listing page should tell a reader, and a crawler, about a listing.
 *
 * - found: the listing loaded.
 * - missing: the API answered and there is no such listing (no data, 404 or
 *   410). Safe to mark noindex: the URL really is gone.
 * - unavailable: the API could not answer (5xx, timeout, lost connection).
 *   The listing may well exist, so the page must not say "not found" or
 *   noindex: a crawl during an outage would otherwise drop live listings.
 */
export type DetailAvailability = "found" | "missing" | "unavailable";

export function detailAvailability({
  hasProperty,
  error,
}: {
  hasProperty: boolean;
  error: unknown;
}): DetailAvailability {
  if (hasProperty) return "found";
  if (!error) return "missing";
  const status = (error as { status?: number | null } | null)?.status ?? null;
  if (status === 404 || status === 410) return "missing";
  return "unavailable";
}
