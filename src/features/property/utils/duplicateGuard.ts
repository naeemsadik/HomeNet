import type { Property } from "../types/property";

/** How far back a listing may have been created and still be "the one that timed out". */
export const RECENT_CREATE_WINDOW_MS = 30 * 60 * 1000;

/**
 * After a create request timed out, the server may still have made the
 * listing. Before creating again, look through the seller's newest listings
 * for a draft with the same title made since the first attempt; if there is
 * one, the form adopts it instead of making a second copy.
 */
export function findTimedOutCreate(
  items: Pick<Property, "id" | "title" | "status" | "created_at">[],
  title: string,
  attemptedAt: number,
  now: number = Date.now(),
): string | null {
  const wanted = title.trim().toLowerCase();
  if (!wanted) return null;
  // A little slack for the two clocks disagreeing.
  const earliest = Math.max(attemptedAt - 2 * 60 * 1000, now - RECENT_CREATE_WINDOW_MS);
  const match = items.find((item) => {
    const created = Date.parse(item.created_at);
    return (
      item.status === "draft" &&
      item.title.trim().toLowerCase() === wanted &&
      Number.isFinite(created) &&
      created >= earliest
    );
  });
  return match?.id ?? null;
}
