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

/** 4xx answers that say nothing about the one file: the session, the clock or the rate limit. */
const ROUND_ENDING_STATUSES = new Set([401, 403, 408, 429]);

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
 * (`onFailed`). A 4xx is about that one file, so the loop moves on; any other
 * failure (offline, timeout, dropped connection, 5xx) ends the round and marks
 * the rest, since each later file would only wait out the same failure. A
 * retry then sends only what failed.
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
      const status = (error as { status?: number | null } | null)?.status ?? null;
      const fileProblem = status !== null && status >= 400 && status < 500 && !ROUND_ENDING_STATUSES.has(status);
      if (!fileProblem || isOfflineError(error)) {
        // A timeout, a lost connection, a server error, an ended session (401, 403),
        // a request timeout (408) or a rate limit (429) will hit every file after
        // this one too. End the round and mark the rest for the retry. Any other
        // 4xx (too large, wrong type) is about this one file.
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
