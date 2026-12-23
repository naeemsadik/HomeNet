/**
 * A listing's photos, the one place the app decides what counts as one.
 *
 * Every screen used to keep only media whose `media_type` was exactly "image".
 * The API does not always send that ("IMAGE", "photo", or no type at all), so
 * those screens showed "No photo provided" for listings that have photos: the
 * phone card only worked because it fell back to the first item. A media item
 * with a URL is a photo unless its type or its address says video.
 */
export interface MediaLike {
  url?: string | null;
  media_type?: string | null;
  display_order?: number | null;
}

/** Cloudinary's video path, or a video file extension. List responses carry no `media_type`. */
const VIDEO_URL = /\/video\/upload\/|\.(?:mp4|mov|webm|m4v)(?:[?#]|$)/i;

export function isListingVideo(media: MediaLike | null | undefined): boolean {
  if (!media?.url) return false;
  return String(media.media_type ?? "").toLowerCase().includes("video") || VIDEO_URL.test(media.url);
}

export function isListingPhoto(media: MediaLike | null | undefined): boolean {
  return Boolean(media?.url) && !isListingVideo(media);
}

const byDisplayOrder = (a: MediaLike, b: MediaLike) => (a.display_order ?? 0) - (b.display_order ?? 0);

/** The listing's videos in display order. Photos and videos are shown apart: see PropertyVideos. */
export function listingVideos<T extends MediaLike>(media: readonly T[] | null | undefined): (T & { url: string })[] {
  return (media ?? []).filter((item): item is T & { url: string } => isListingVideo(item)).sort(byDisplayOrder);
}

/** The photo URLs in display order. */
export function listingPhotos(media: readonly MediaLike[] | null | undefined): string[] {
  return (media ?? [])
    .filter(isListingPhoto)
    .sort(byDisplayOrder)
    .map((m) => m.url as string);
}

/** The cover photo: the first photo in display order, or null. */
export function listingCover(media: readonly MediaLike[] | null | undefined): string | null {
  return listingPhotos(media)[0] ?? null;
}
