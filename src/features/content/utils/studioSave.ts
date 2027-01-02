import { ApiError, isOfflineError } from "@/services/apiClient";
import type { CoverUpload } from "@/services/contentApi";
import type { ContentCreateInput, ContentPost, ContentUpdateInput } from "../types/content";
import { createInput, updateInput, type StudioForm } from "./studioForm";

/**
 * One press of Save or Publish, as the API needs it done:
 *
 *   1. create the post as a draft (no cover: the API refuses one, 1908), or
 *      PATCH the existing one;
 *   2. upload the picked cover to the post, if there is one;
 *   3. PATCH the status to published, if that was asked for.
 *
 * Every step answers with the whole post and its new `version`, which the
 * next step uses. When a step fails, the result still carries the latest
 * post, so pressing Save again continues with that post: a failed cover
 * upload never leads to a second draft.
 *
 * An upload can also finish on the server after the browser gave up waiting.
 * The post is then read again, so a stored photo counts as uploaded and the
 * next save does not meet its own change as someone else's.
 */

export interface StudioApi {
  get: (id: string) => Promise<ContentPost>;
  create: (input: ContentCreateInput) => Promise<ContentPost>;
  update: (id: string, input: ContentUpdateInput) => Promise<ContentPost>;
  upload: (id: string, file: CoverUpload, alt: { alt_en?: string; alt_bn?: string }, fileName?: string) => Promise<ContentPost>;
}

export type SaveStage = "create" | "update" | "cover" | "publish";

export type SaveResult =
  | { ok: true; post: ContentPost }
  | { ok: false; post: ContentPost | null; stage: SaveStage; error: unknown };

export interface SaveRequest {
  form: StudioForm;
  /** The post as the server last returned it, or null for a new one. */
  post: ContentPost | null;
  cover: { file: CoverUpload; name?: string } | null;
  publish: boolean;
}

/** The request went out and no answer came back: the server may have done the work. */
const answerLost = (error: unknown) => error instanceof ApiError && error.status === null && !isOfflineError(error);

/**
 * The post with the new cover, when a lost upload did reach the server. Each save moves `version` on
 * by one, so exactly one step with another cover is this upload. Anything else returns null: a
 * colleague may have saved in between, and that must still show as a conflict.
 */
async function storedUpload(api: StudioApi, before: ContentPost): Promise<ContentPost | null> {
  try {
    const now = await api.get(before.id);
    const coverChanged = Boolean(now.cover_image) && now.cover_image?.public_id !== before.cover_image?.public_id;
    return now.version === before.version + 1 && coverChanged ? now : null;
  } catch {
    return null;
  }
}

export async function saveStudio(api: StudioApi, { form, post, cover, publish }: SaveRequest): Promise<SaveResult> {
  let latest = post;
  const coverFile = form.blocks.cover ? cover : null;

  try {
    if (!latest) {
      latest = await api.create(createInput(form));
    } else {
      const input = updateInput(form, latest, { coverFileChosen: Boolean(coverFile) });
      // Nothing to upload in between, so the status can ride on the same PATCH.
      if (publish && !coverFile && latest.status !== "published") input.status = "published";
      latest = await api.update(latest.id, input);
    }
  } catch (error) {
    return { ok: false, post: latest, stage: post ? "update" : "create", error };
  }

  if (coverFile) {
    try {
      latest = await api.upload(
        latest.id,
        coverFile.file,
        { alt_en: form.cover.alt_en.trim() || undefined, alt_bn: form.cover.alt_bn.trim() || undefined },
        coverFile.name,
      );
    } catch (error) {
      const stored = answerLost(error) ? await storedUpload(api, latest) : null;
      if (!stored) return { ok: false, post: latest, stage: "cover", error };
      latest = stored;
    }
  }

  if (publish && latest.status !== "published") {
    try {
      latest = await api.update(latest.id, { version: latest.version, status: "published" });
    } catch (error) {
      return { ok: false, post: latest, stage: "publish", error };
    }
  }

  return { ok: true, post: latest };
}
