/**
 * Every listing needs at least one photo before it is sent for review or
 * saved from Edit. A video does not count: the cards, search results and
 * shared links all show a photo, and a listing without one looks broken.
 * Drafts may still be saved without photos.
 */
export const MIN_PHOTOS = 1;

type MediaLike = { mediaType: "image" | "video" };

export function photoCount(media: readonly MediaLike[]): number {
  return media.filter((item) => item.mediaType === "image").length;
}

export function hasEnoughPhotos(count: number): boolean {
  return count >= MIN_PHOTOS;
}
