import { Platform } from "react-native";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import type { UploadInput } from "@/services/upload";

/** Photos larger than this on their longest side are scaled down before upload. */
export const MAX_IMAGE_EDGE = 1600;
export const IMAGE_QUALITY = 0.8;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** What the API stores. It answers WebM with error 1511; MOV is what an iPhone records. */
export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/quicktime"];

export type MediaProblem = "imageType" | "videoType" | "imageSize" | "videoSize";

/** What the picker tells us about a file; any of it may be missing. */
export interface PickedAsset {
  uri: string;
  mimeType?: string | null;
  fileSize?: number | null;
  fileName?: string | null;
  width?: number;
  height?: number;
  file?: File;
}

/**
 * Checks a picked file before anything is uploaded. A missing type or size is
 * not a failure: some Android pickers omit them. A photo's size is not checked
 * here: a 15 MB camera photo is scaled to about 1 MB first, and only what is
 * left over the limit after that is refused (see isTooLargeAfterPrep).
 */
export function checkPickedMedia(
  asset: PickedAsset,
  mediaType: "image" | "video",
  /** Photos are shrunk before upload, so their size is checked afterwards (see prepareImageForUpload). */
  { sizeAfterPrep = mediaType === "image" }: { sizeAfterPrep?: boolean } = {},
): MediaProblem | null {
  const type = asset.mimeType ?? asset.file?.type ?? null;
  const size = asset.fileSize ?? asset.file?.size ?? null;
  const allowed = mediaType === "image" ? ALLOWED_IMAGE_TYPES : ALLOWED_VIDEO_TYPES;
  if (type && !allowed.includes(type)) return mediaType === "image" ? "imageType" : "videoType";
  const limit = mediaType === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (!sizeAfterPrep && size && size > limit) return mediaType === "image" ? "imageSize" : "videoSize";
  return null;
}

/** The longest side brought down to MAX_IMAGE_EDGE, keeping the shape; null when already small enough. */
export function resizeTarget(width?: number, height?: number): { width: number } | { height: number } | null {
  // Size unknown: re-encode only. Resizing to a fixed width could enlarge a small photo.
  if (!width || !height) return null;
  if (Math.max(width, height) <= MAX_IMAGE_EDGE) return null;
  return width >= height ? { width: MAX_IMAGE_EDGE } : { height: MAX_IMAGE_EDGE };
}

/** The format a photo is saved in: PNG and WebP keep theirs (and any transparency), the rest become JPEG. */
export function outputFormat(type?: string | null): { format: SaveFormat; mime: string; ext: string } {
  if (type === "image/png") return { format: SaveFormat.PNG, mime: "image/png", ext: "png" };
  if (type === "image/webp") return { format: SaveFormat.WEBP, mime: "image/webp", ext: "webp" };
  return { format: SaveFormat.JPEG, mime: "image/jpeg", ext: "jpg" };
}

/** A prepared photo still over the limit (only knowable when it is a Blob, i.e. on the web). */
export function isTooLargeAfterPrep(file: UploadInput): boolean {
  return typeof Blob !== "undefined" && file instanceof Blob && file.size > MAX_IMAGE_BYTES;
}

/**
 * Scales a photo down and re-encodes it, so a 10 MB phone photo goes up as
 * roughly 0.5–1 MB. PNG and WebP stay in their own format: converting a
 * transparent floor plan or logo to JPEG would turn the background black.
 * Falls back to the original if anything fails: a slower upload is better
 * than none.
 */
export async function prepareImageForUpload(asset: PickedAsset): Promise<UploadInput> {
  const original = toUploadInput(asset);
  try {
    const out = outputFormat(asset.mimeType ?? asset.file?.type);
    const target = resizeTarget(asset.width, asset.height);
    const result = await manipulateAsync(asset.uri, target ? [{ resize: target }] : [], {
      compress: IMAGE_QUALITY,
      format: out.format,
    });
    const name = renamed(asset.fileName, out.ext);
    if (Platform.OS === "web") {
      const blob = await (await fetch(result.uri)).blob();
      // Re-encoding a small, already-compressed photo can make it bigger; keep the smaller.
      if (asset.file && blob.size >= asset.file.size) return original;
      return new File([blob], name, { type: out.mime });
    }
    return { uri: result.uri, name, type: out.mime };
  } catch {
    return original;
  }
}

function renamed(fileName: string | null | undefined, ext: string): string {
  const base = (fileName || "property").replace(/\.[^.]+$/, "");
  return `${base}.${ext}`;
}

function toUploadInput(asset: PickedAsset): UploadInput {
  return asset.file ?? {
    uri: asset.uri,
    name: asset.fileName || "property.jpg",
    type: asset.mimeType || "image/jpeg",
  };
}
