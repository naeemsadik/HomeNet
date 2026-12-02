import { Platform } from "react-native";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import type { UploadInput } from "@/services/upload";

/** Photos larger than this on their longest side are scaled down before upload. */
export const MAX_IMAGE_EDGE = 1600;
export const IMAGE_QUALITY = 0.8;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];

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
 * not a failure: some Android pickers omit them. Photos are re-encoded below
 * the limit anyway, and the server checks again.
 */
export function checkPickedMedia(asset: PickedAsset, mediaType: "image" | "video"): MediaProblem | null {
  const type = asset.mimeType ?? asset.file?.type ?? null;
  const size = asset.fileSize ?? asset.file?.size ?? null;
  const allowed = mediaType === "image" ? ALLOWED_IMAGE_TYPES : ALLOWED_VIDEO_TYPES;
  if (type && !allowed.includes(type)) return mediaType === "image" ? "imageType" : "videoType";
  const limit = mediaType === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (size && size > limit) return mediaType === "image" ? "imageSize" : "videoSize";
  return null;
}

/** The longest side brought down to MAX_IMAGE_EDGE, keeping the shape; null when already small enough. */
export function resizeTarget(width?: number, height?: number): { width: number } | { height: number } | null {
  // Size unknown: re-encode only. Resizing to a fixed width could enlarge a small photo.
  if (!width || !height) return null;
  if (Math.max(width, height) <= MAX_IMAGE_EDGE) return null;
  return width >= height ? { width: MAX_IMAGE_EDGE } : { height: MAX_IMAGE_EDGE };
}

/**
 * Scales a photo down and re-encodes it as JPEG, so a 10 MB phone photo goes up
 * as roughly 0.5–1 MB. Falls back to the original if anything fails: a slower
 * upload is better than none.
 */
export async function prepareImageForUpload(asset: PickedAsset): Promise<UploadInput> {
  const original = toUploadInput(asset);
  try {
    const target = resizeTarget(asset.width, asset.height);
    const result = await manipulateAsync(asset.uri, target ? [{ resize: target }] : [], {
      compress: IMAGE_QUALITY,
      format: SaveFormat.JPEG,
    });
    const name = jpegName(asset.fileName);
    if (Platform.OS === "web") {
      const blob = await (await fetch(result.uri)).blob();
      // Re-encoding a small, already-compressed photo can make it bigger; keep the smaller.
      if (asset.file && blob.size >= asset.file.size) return original;
      return new File([blob], name, { type: "image/jpeg" });
    }
    return { uri: result.uri, name, type: "image/jpeg" };
  } catch {
    return original;
  }
}

function jpegName(fileName?: string | null): string {
  const base = (fileName || "property").replace(/\.[^.]+$/, "");
  return `${base}.jpg`;
}

function toUploadInput(asset: PickedAsset): UploadInput {
  return asset.file ?? {
    uri: asset.uri,
    name: asset.fileName || "property.jpg",
    type: asset.mimeType || "image/jpeg",
  };
}
