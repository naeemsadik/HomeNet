import type { UploadInput } from "@/services/upload";
import { isOfflineError } from "@/services/apiClient";
import type { WizardMediaItem } from "../stores/propertyWizardStore";

/** What the API returns for a stored photo or video. */
export interface StoredMedia {
  id: string;
  url: string;
  display_order: number;
  media_type: "image" | "video";
}

export interface UploadOutcome {
  /** Files sent this round that the server stored. */
  uploaded: number;
  /** Local ids of the files that failed this round; they stay on the device for a retry. */
  failedIds: string[];
  /** Everything that still had to go up when the round started. */
  total: number;
  /** The first failure, for its message. */
  firstError?: unknown;
}

/**
 * Uploads the photos and videos still on the device, one at a time, in the order
 * they were added; each keeps its place in the list as its display order.
 *
 * One failed file no longer stops the rest: each success is swapped for its
 * stored copy straight away (`onUploaded`), each failure is reported
 * (`onFailed`) and the loop moves on. A retry then sends only what failed.
 * Losing the connection does stop it, since every later file would fail too.
 */
export async function uploadLocalMedia(
  items: WizardMediaItem[],
  upload: (file: UploadInput, mediaType: "image" | "video", displayOrder: number) => Promise<StoredMedia>,
  onUploaded: (localId: string, stored: WizardMediaItem) => void,
  onProgress?: (done: number, total: number) => void,
  onFailed?: (localId: string) => void,
): Promise<UploadOutcome> {
  const pending = items.filter((item): item is WizardMediaItem & { file: UploadInput } => item.file !== undefined);
  const outcome: UploadOutcome = { uploaded: 0, failedIds: [], total: pending.length };
  for (const [index, item] of pending.entries()) {
    onProgress?.(index, pending.length);
    try {
      const stored = await upload(item.file, item.mediaType, items.indexOf(item));
      onUploaded(item.id, {
        id: stored.id,
        url: stored.url,
        displayOrder: stored.display_order,
        mediaType: stored.media_type,
        name: item.name,
      });
      outcome.uploaded += 1;
    } catch (error) {
      outcome.firstError ??= error;
      if (isOfflineError(error)) {
        // Everything from here on fails the same way; mark it all for the retry.
        for (const rest of pending.slice(index)) {
          outcome.failedIds.push(rest.id);
          onFailed?.(rest.id);
        }
        break;
      }
      outcome.failedIds.push(item.id);
      onFailed?.(item.id);
    }
  }
  onProgress?.(outcome.uploaded + outcome.failedIds.length, pending.length);
  return outcome;
}
