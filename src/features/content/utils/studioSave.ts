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
 */

export interface StudioApi {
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
      return { ok: false, post: latest, stage: "cover", error };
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
