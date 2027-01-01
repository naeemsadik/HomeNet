import type { PropertyStatus } from "@/types/api";

/**
 * Every listing needs at least one photo before it is sent for review or
 * saved from Edit. A video does not count: the cards, search results and
 * shared links all show a photo, and a listing without one looks broken.
 * Drafts may still be saved without photos (savesWithoutPhotos).
 */
export const MIN_PHOTOS = 1;

type MediaLike = { mediaType: "image" | "video" };

export function photoCount(media: readonly MediaLike[]): number {
  return media.filter((item) => item.mediaType === "image").length;
}

export function hasEnoughPhotos(count: number): boolean {
  return count >= MIN_PHOTOS;
}

/**
 * Whether Edit may save this listing with no photo. A draft may. The API files a draft as
 * "pending" once its title, type, purpose, price and phone are in, so a pending listing that
 * was opened with no photo counts as one too. `ready_to_publish` is approved, not a draft,
 * whatever its status says.
 */
export function savesWithoutPhotos(
  listing: { status: PropertyStatus; ready_to_publish?: boolean | null },
  photosWhenOpened: number,
): boolean {
  if (listing.ready_to_publish) return false;
  return listing.status === "draft" || (listing.status === "pending" && photosWhenOpened === 0);
}
