/**
 * The saved photos the owner took out of the edit form. The form holds each
 * photo by its address, so a saved photo is gone when its address is no longer
 * in the form's list.
 */
export function removedPhotos<T extends { url: string }>(saved: T[], inForm: { uri: string }[]): T[] {
  const kept = new Set(inForm.map((image) => image.uri));
  return saved.filter((photo) => !kept.has(photo.url));
}

/** The API keeps at most twenty photos per listing. */
export const MAX_PHOTOS = 20;

/**
 * The removed items that must go before the new ones can come: the API refuses an upload
 * while the listing is at its limit, counting what the form has taken out but not yet deleted.
 */
export function removalsToMakeRoom<T extends { url: string }>(
  saved: T[],
  inForm: { uri: string; file?: unknown }[],
  limit: number,
): T[] {
  const added = inForm.filter((item) => item.file && !item.uri.startsWith("http")).length;
  return removedPhotos(saved, inForm).slice(0, Math.max(0, saved.length + added - limit));
}

/**
 * Saves the photo changes of one edit (and its videos): new photos go up first, then removed ones
 * come down. A listing that must keep a photo never passes through having none,
 * which matters because the API refuses to remove the last photo. `first` are the few
 * removals a full listing needs before anything fits (see removalsToMakeRoom).
 */
export async function applyPhotoEdits<T extends { url: string }, F = Blob | File>({
  saved,
  inForm,
  first = [],
  upload,
  remove,
}: {
  saved: T[];
  inForm: { uri: string; file?: F }[];
  first?: T[];
  upload: (file: F) => Promise<unknown>;
  remove: (photo: T) => Promise<unknown>;
}): Promise<void> {
  for (const photo of first) await remove(photo);
  for (const image of inForm) {
    if (image.file && !image.uri.startsWith("http")) await upload(image.file);
  }
  for (const photo of removedPhotos(saved, inForm)) {
    if (!first.includes(photo)) await remove(photo);
  }
}
