/**
 * The Content Portal API, as the backend release guide (issue #180 on the API
 * repo) describes it. Field names are the API's own snake_case: these types
 * describe the wire, and the guide screens get their own shape from
 * `guideFromContent`.
 */

export const CONTENT_STATUSES = ["draft", "published", "archived"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const CONTENT_CATEGORIES = ["buyer", "seller", "renter", "legal", "market_trends", "news"] as const;
export type ContentCategory = (typeof CONTENT_CATEGORIES)[number];

export const TEMPLATE_TYPES = ["article", "video_guide", "video_only", "photo_story"] as const;
export type TemplateType = (typeof TEMPLATE_TYPES)[number];

export const RISK_NOTE_TYPES = ["warning", "legal_notice", "tip"] as const;
export type RiskNoteType = (typeof RISK_NOTE_TYPES)[number];

export type VideoAspectRatio = "9:16" | "16:9";

/** What an editor sends. The server works out the platform and the player address. */
export interface ContentVideoInput {
  original_url: string;
  aspect_ratio?: VideoAspectRatio;
  /** 20 characters at most, e.g. "3:32". */
  duration_label?: string;
}

/** What the server returns. Only `embed_url` ever goes into an iframe. */
export interface ContentVideo {
  platform: "youtube" | "facebook";
  embed_url: string;
  aspect_ratio: VideoAspectRatio;
  original_url: string;
  duration_label?: string | null;
}

export interface ContentAttribution {
  creator_name: string;
  creator_name_bn?: string | null;
  /** https only. */
  creator_url?: string | null;
  disclaimer_en?: string | null;
  disclaimer_bn?: string | null;
}

export interface ContentRiskNote {
  type: RiskNoteType;
  text_en: string;
  text_bn: string;
}

export interface ContentSeo {
  meta_title_en?: string | null;
  meta_title_bn?: string | null;
  meta_desc_en?: string | null;
  meta_desc_bn?: string | null;
  /** 20 at most. */
  keywords?: string[] | null;
}

export interface ContentCoverImage {
  url: string;
  public_id: string;
  alt_en?: string | null;
  alt_bn?: string | null;
}

/** A row of `GET /v1/admin/contents`: no bodies. */
export interface ContentListItem {
  id: string;
  slug: string;
  category: ContentCategory;
  template_type: TemplateType;
  title_en: string;
  title_bn: string;
  excerpt_en: string | null;
  excerpt_bn: string | null;
  cover_image: ContentCoverImage | null;
  video: ContentVideo | null;
  published_at: string | null;
  updated_at: string;
  status: ContentStatus;
  version: number;
  author_id: string;
  created_at: string;
}

/** "The full post": what every admin write returns. */
export interface ContentPost extends ContentListItem {
  content_md_en: string | null;
  content_md_bn: string | null;
  old_cover_ids?: string[];
  attribution: ContentAttribution | null;
  risk_note: ContentRiskNote | null;
  seo: ContentSeo | null;
}

/** A card from `GET /v1/guides`: published only, no bodies. */
export interface PublicGuideSummary {
  id: string;
  slug: string;
  category: ContentCategory;
  template_type: TemplateType;
  title_en: string;
  title_bn: string;
  excerpt_en: string | null;
  excerpt_bn: string | null;
  cover_image: ContentCoverImage | null;
  video: ContentVideo | null;
  published_at: string | null;
  updated_at: string | null;
}

/** `GET /v1/guides/:slug`, and each item of `GET /v1/guides/export`. */
export interface PublicGuide extends PublicGuideSummary {
  content_md_en: string | null;
  content_md_bn: string | null;
  attribution: ContentAttribution | null;
  risk_note: ContentRiskNote | null;
  seo: ContentSeo | null;
}

export interface ContentPage<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

/** The fields a create may carry. Anything else is refused with 1001. */
export interface ContentCreateInput {
  slug?: string;
  status?: Extract<ContentStatus, "draft" | "published">;
  category: ContentCategory;
  template_type: TemplateType;
  title_en: string;
  title_bn: string;
  excerpt_en?: string | null;
  excerpt_bn?: string | null;
  content_md_en?: string | null;
  content_md_bn?: string | null;
  video?: ContentVideoInput | null;
  attribution?: ContentAttribution | null;
  risk_note?: ContentRiskNote | null;
  seo?: ContentSeo | null;
}

/**
 * A PATCH. A field left out stays as it is; `null` clears an optional one.
 * `video`, `attribution`, `risk_note` and `seo` replace the whole object.
 */
export type ContentUpdateInput = Partial<Omit<ContentCreateInput, "status">> & {
  version: number;
  status?: ContentStatus;
  /** Only to change the alt text of the post's own cover, or `null` to remove it. */
  cover_image?: ContentCoverImage | null;
};

export interface ContentListQuery {
  status?: ContentStatus;
  category?: ContentCategory;
  /** Searches both titles; 100 characters at most. */
  q?: string;
  page?: number;
  /** 50 at most. */
  limit?: number;
}

export interface PublicGuideQuery {
  category?: ContentCategory;
  page?: number;
  limit?: number;
}

/** The error codes the content routes answer with. Check the code, never the message. */
export const CONTENT_ERROR = {
  TOO_MANY_REQUESTS: 1000,
  VALIDATION: 1001,
  FORBIDDEN: 1003,
  UNAUTHORIZED: 1100,
  INVALID_FILE: 1511,
  FILE_TOO_LARGE: 1512,
  STORAGE_FAILED: 1514,
  NOT_FOUND: 1900,
  SLUG_TAKEN: 1901,
  SLUG_LOCKED: 1902,
  BAD_SLUG: 1903,
  NOT_READY_TO_PUBLISH: 1904,
  BAD_STATUS_MOVE: 1905,
  VERSION_CONFLICT: 1906,
  BAD_VIDEO_URL: 1907,
  COVER_NOT_ALLOWED: 1908,
  TOO_LONG: 1909,
  NOT_ARCHIVED: 1912,
  NOT_AUTHOR: 1913,
} as const;
export type ContentErrorCode = (typeof CONTENT_ERROR)[keyof typeof CONTENT_ERROR];
