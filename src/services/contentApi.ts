import apiClient, { ApiError, UPLOAD_TIMEOUT_MS, type ApiRequestConfig } from "./apiClient";
import type { UserRole } from "@/features/admin/types/admin";
import { hasPermission, isAdmin } from "@/lib/permissions";
import type { ApiResponse } from "@/types/api";
import {
  CONTENT_ERROR,
  type ContentAttribution,
  type ContentCoverImage,
  type ContentCreateInput,
  type ContentListItem,
  type ContentListQuery,
  type ContentPage,
  type ContentPost,
  type ContentRiskNote,
  type ContentSeo,
  type ContentStatus,
  type ContentUpdateInput,
  type ContentVideoInput,
  type PublicGuide,
  type PublicGuideQuery,
  type PublicGuideSummary,
  type TemplateType,
} from "@/features/content/types/content";

/**
 * The Content Portal API (issue #180 on the API repo).
 *
 * The server refuses any body field it does not know (400, code 1001), so
 * every write goes through a builder that copies the allowed fields and
 * nothing else, nested objects included. A form can hold extra state (a
 * preview flag, the old version) without it ever reaching the request.
 */

export const CONTENT_PERMISSION = { manage: "manage_content", delete: "delete_content" } as const;
export const MAX_PAGE_SIZE = 50;
export const MAX_QUERY_LENGTH = 100;
export const MAX_COVER_BYTES = 10 * 1024 * 1024;
export const COVER_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

// ─── Payload builders ──────────────────────────────────────────────────────

type Obj = Record<string, unknown>;
const isObj = (value: unknown): value is Obj => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Copies `keys` that are present, so a left-out field stays left out (a PATCH then leaves it unchanged). */
function pick(source: Obj, keys: readonly string[]): Obj {
  const out: Obj = {};
  for (const key of keys) if (key in source && source[key] !== undefined) out[key] = source[key];
  return out;
}

/** A nested object through its own whitelist. `null` passes through: it clears the field. */
function nested<T>(value: unknown, keys: readonly string[]): T | null | undefined {
  if (value === null) return null;
  if (!isObj(value)) return undefined;
  return pick(value, keys) as T;
}

const VIDEO_KEYS = ["original_url", "aspect_ratio", "duration_label"] as const;
const ATTRIBUTION_KEYS = ["creator_name", "creator_name_bn", "creator_url", "disclaimer_en", "disclaimer_bn"] as const;
const RISK_NOTE_KEYS = ["type", "text_en", "text_bn"] as const;
const SEO_KEYS = ["meta_title_en", "meta_title_bn", "meta_desc_en", "meta_desc_bn", "keywords"] as const;
const COVER_KEYS = ["url", "public_id", "alt_en", "alt_bn"] as const;
const SCALAR_KEYS = [
  "slug",
  "status",
  "category",
  "template_type",
  "title_en",
  "title_bn",
  "excerpt_en",
  "excerpt_bn",
  "content_md_en",
  "content_md_bn",
] as const;

function withNested(source: Obj, out: Obj): Obj {
  const video = nested<ContentVideoInput>(source.video, VIDEO_KEYS);
  const attribution = nested<ContentAttribution>(source.attribution, ATTRIBUTION_KEYS);
  const riskNote = nested<ContentRiskNote>(source.risk_note, RISK_NOTE_KEYS);
  const seo = nested<ContentSeo>(source.seo, SEO_KEYS);
  if (video !== undefined) out.video = video;
  if (attribution !== undefined) out.attribution = attribution;
  if (riskNote !== undefined) out.risk_note = riskNote;
  if (seo !== undefined) out.seo = seo;
  return out;
}

/**
 * The body of a create. `cover_image` is never sent here (the server answers
 * 1908): a cover goes up with `uploadContentCover` once the post exists.
 */
export function buildCreatePayload(input: ContentCreateInput): Obj {
  const source = input as unknown as Obj;
  const out = pick(source, SCALAR_KEYS);
  // A new post starts as a draft or goes straight out; "archived" is refused (1905).
  if (out.status !== undefined && out.status !== "draft" && out.status !== "published") delete out.status;
  return withNested(source, out);
}

/** The body of a PATCH: `version` plus whatever changed. */
export function buildUpdatePayload(input: ContentUpdateInput): Obj {
  const source = input as unknown as Obj;
  const out: Obj = { version: input.version, ...pick(source, SCALAR_KEYS) };
  const cover = nested<ContentCoverImage>(source.cover_image, COVER_KEYS);
  if (cover !== undefined) out.cover_image = cover;
  return withNested(source, out);
}

// ─── Errors ────────────────────────────────────────────────────────────────

export interface ContentApiFailure {
  /** The API's `error_code`, or null when the request never got an answer. */
  code: number | null;
  status: number | null;
  message: string;
  /** What is missing for 1904, or the field problems for 1001. */
  errors: string[];
  isVersionConflict: boolean;
  isFileTooLarge: boolean;
  isNotReadyToPublish: boolean;
}

/**
 * Reads a failed content request. Decides by `error_code` only: the guide
 * says 1512 can arrive as a 413 or a 400 with different wording, and message
 * text is for people.
 */
export function parseContentError(error: unknown): ContentApiFailure {
  const api = error instanceof ApiError ? error : null;
  const code = api?.errorCode ?? null;
  return {
    code,
    status: api?.status ?? null,
    message: error instanceof Error ? error.message : String(error),
    errors: api?.validationErrors ?? [],
    isVersionConflict: code === CONTENT_ERROR.VERSION_CONFLICT,
    isFileTooLarge: code === CONTENT_ERROR.FILE_TOO_LARGE,
    isNotReadyToPublish: code === CONTENT_ERROR.NOT_READY_TO_PUBLISH,
  };
}

// ─── Rules ─────────────────────────────────────────────────────────────────

/** Draft ↔ published, either → archived, and archived comes back only as a draft. */
const STATUS_MOVES: Record<ContentStatus, readonly ContentStatus[]> = {
  draft: ["published", "archived"],
  published: ["draft", "archived"],
  archived: ["draft"],
};

export function canMoveStatus(from: ContentStatus, to: ContentStatus): boolean {
  return from === to || STATUS_MOVES[from].includes(to);
}

export function nextStatuses(from: ContentStatus): readonly ContentStatus[] {
  return STATUS_MOVES[from];
}

export type PublishProblem = "body_both" | "body_one" | "video" | "attribution" | "cover";

const filled = (value: string | null | undefined) => Boolean(value && value.trim());

type Publishable = Pick<ContentPost, "template_type" | "content_md_en" | "content_md_bn" | "attribution" | "cover_image"> & {
  video: unknown;
};

/**
 * What a post still needs before it can be published, by template. Empty when
 * it is ready. Mirrors the server (1904), so the form can say so before saving.
 */
export function publishProblems(post: Publishable): PublishProblem[] {
  const en = filled(post.content_md_en);
  const bn = filled(post.content_md_bn);
  const needs: Record<TemplateType, PublishProblem[]> = {
    article: en && bn ? [] : ["body_both"],
    video_guide: [...(post.video ? [] : (["video"] as const)), ...(en || bn ? [] : (["body_one"] as const))],
    video_only: [...(post.video ? [] : (["video"] as const)), ...(filled(post.attribution?.creator_name) ? [] : (["attribution"] as const))],
    photo_story: post.cover_image ? [] : ["cover"],
  };
  return needs[post.template_type];
}

export interface ContentViewer {
  id: string;
  roles: UserRole[];
}

/** May open the Content Studio at all. */
export function canManageContent(roles: UserRole[]): boolean {
  return hasPermission(roles, CONTENT_PERMISSION.manage);
}

/** May edit, upload to or archive this post: its author, or an admin. Everyone with the permission may read it. */
export function canEditContent(viewer: ContentViewer | null | undefined, post: Pick<ContentListItem, "author_id">): boolean {
  if (!viewer || !canManageContent(viewer.roles)) return false;
  return post.author_id === viewer.id || isAdmin(viewer.roles);
}

/** May delete for good: admins holding `delete_content`, and only an archived post (else 1912). */
export function canPermanentDelete(viewer: ContentViewer | null | undefined, post: Pick<ContentListItem, "status">): boolean {
  return Boolean(viewer && hasPermission(viewer.roles, CONTENT_PERMISSION.delete) && post.status === "archived");
}

/** A cover the server will take, checked before the upload starts. Null when fine. */
export function coverFileProblem(file: { type?: string; size?: number }): "type" | "size" | null {
  if (!file.type || !(COVER_TYPES as readonly string[]).includes(file.type)) return "type";
  if (typeof file.size === "number" && file.size > MAX_COVER_BYTES) return "size";
  return null;
}

// ─── Requests ──────────────────────────────────────────────────────────────

function clampQuery<T extends { limit?: number; page?: number }>(query: T): T {
  const out = { ...query };
  if (out.limit !== undefined) out.limit = Math.min(Math.max(1, Math.floor(out.limit)), MAX_PAGE_SIZE);
  if (out.page !== undefined) out.page = Math.max(1, Math.floor(out.page));
  return out;
}

function unwrap<T>(body: ApiResponse<T>): T {
  if (body.data === null || body.data === undefined) throw new ApiError(body.message || "Empty response", null, body.error_code ?? null);
  return body.data;
}

export async function listAdminContents(query: ContentListQuery = {}): Promise<ContentPage<ContentListItem>> {
  const params = clampQuery({ ...query, q: query.q?.trim().slice(0, MAX_QUERY_LENGTH) || undefined });
  const { data } = await apiClient.get<ApiResponse<ContentPage<ContentListItem>>>("/v1/admin/contents", { params });
  return unwrap(data);
}

export async function getAdminContent(id: string): Promise<ContentPost> {
  const { data } = await apiClient.get<ApiResponse<ContentPost>>(`/v1/admin/contents/${encodeURIComponent(id)}`);
  return unwrap(data);
}

export async function createContent(input: ContentCreateInput): Promise<ContentPost> {
  const { data } = await apiClient.post<ApiResponse<ContentPost>>("/v1/admin/contents", buildCreatePayload(input));
  return unwrap(data);
}

export async function updateContent(id: string, input: ContentUpdateInput): Promise<ContentPost> {
  const { data } = await apiClient.patch<ApiResponse<ContentPost>>(
    `/v1/admin/contents/${encodeURIComponent(id)}`,
    buildUpdatePayload(input),
  );
  return unwrap(data);
}

/** Uploads or replaces the cover. The response is the full post with a new `version`. */
/** A picked image: a Blob on the web, a file reference in the app. */
export type CoverUpload = Blob | { uri: string; name: string; type: string };

export async function uploadContentCover(
  id: string,
  file: CoverUpload,
  alt: { alt_en?: string; alt_bn?: string } = {},
  fileName = "cover",
): Promise<ContentPost> {
  const form = new FormData();
  if (typeof Blob !== "undefined" && file instanceof Blob) form.append("file", file, fileName);
  // React Native's FormData takes a { uri, name, type } file reference.
  else form.append("file", file as unknown as Blob);
  if (alt.alt_en) form.append("alt_en", alt.alt_en.slice(0, 300));
  if (alt.alt_bn) form.append("alt_bn", alt.alt_bn.slice(0, 300));
  const { data } = await apiClient.post<ApiResponse<ContentPost>>(`/v1/admin/contents/${encodeURIComponent(id)}/media`, form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return unwrap(data);
}

/** Archives the post (hidden, kept). Safe to repeat. */
export async function archiveContent(id: string): Promise<ContentPost> {
  const { data } = await apiClient.delete<ApiResponse<ContentPost>>(`/v1/admin/contents/${encodeURIComponent(id)}`);
  return unwrap(data);
}

/** Deletes an archived post and its images for good. */
export async function deleteContentPermanently(id: string): Promise<{ id: string }> {
  const { data } = await apiClient.delete<ApiResponse<{ id: string }>>(
    `/v1/admin/contents/${encodeURIComponent(id)}/permanent`,
  );
  return unwrap(data);
}

export async function listPublicGuides(query: PublicGuideQuery = {}): Promise<ContentPage<PublicGuideSummary>> {
  const config: ApiRequestConfig = { params: clampQuery(query), timeout: 5000, expectedStatuses: [404] };
  const { data } = await apiClient.get<ApiResponse<ContentPage<PublicGuideSummary>>>("/v1/guides", config);
  return unwrap(data);
}

export async function getPublicGuide(slug: string): Promise<PublicGuide> {
  const config: ApiRequestConfig = { timeout: 5000, expectedStatuses: [404] };
  const { data } = await apiClient.get<ApiResponse<PublicGuide>>(`/v1/guides/${encodeURIComponent(slug)}`, config);
  return unwrap(data);
}
