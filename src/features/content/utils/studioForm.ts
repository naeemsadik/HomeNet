import { guideFromContent } from "@/features/news/utils/contentGuide";
import type { PropertyGuide } from "@/features/news/types/news";
import { publishProblems, type PublishProblem } from "@/services/contentApi";
import type {
  ContentAttribution,
  ContentCategory,
  ContentCoverImage,
  ContentCreateInput,
  ContentPost,
  ContentRiskNote,
  ContentSeo,
  ContentUpdateInput,
  ContentVideoInput,
  RiskNoteType,
  TemplateType,
  VideoAspectRatio,
} from "../types/content";

/**
 * The Content Studio's form: everything an editor can change, as the inputs
 * hold it (strings, never null), plus which optional blocks are switched on.
 * Turning the form into a request body happens in one place, here, so the
 * whitelist in contentApi and the "replaced whole on PATCH" rule hold.
 */

export const LIMITS = {
  title: 200,
  excerpt: 500,
  body: 100_000,
  alt: 300,
  duration: 20,
  keywords: 20,
  slug: 200,
} as const;

/** What Google shows without cutting, as editors are told. */
export const SEO_GUIDE = { title: [50, 60], description: [135, 155] } as const;

export type Block = "cover" | "video" | "attribution" | "riskNote" | "seo";
export const BLOCKS: readonly Block[] = ["cover", "video", "attribution", "riskNote", "seo"];

export interface StudioForm {
  template_type: TemplateType;
  category: ContentCategory;
  title_en: string;
  title_bn: string;
  excerpt_en: string;
  excerpt_bn: string;
  content_md_en: string;
  content_md_bn: string;
  slug: string;
  blocks: Record<Block, boolean>;
  cover: { alt_en: string; alt_bn: string };
  /** `aspect_ratio` is null until the editor picks one: the API then goes by the link. */
  video: { original_url: string; aspect_ratio: VideoAspectRatio | null; duration_label: string };
  attribution: { creator_name: string; creator_name_bn: string; creator_url: string; disclaimer_en: string; disclaimer_bn: string };
  riskNote: { type: RiskNoteType; text_en: string; text_bn: string };
  seo: { meta_title_en: string; meta_title_bn: string; meta_desc_en: string; meta_desc_bn: string; keywords: string };
}

/** The block a template cannot publish without, opened for the editor straight away. */
const TEMPLATE_BLOCKS: Record<TemplateType, Block[]> = {
  article: [],
  video_guide: ["video"],
  video_only: ["video", "attribution"],
  photo_story: ["cover"],
};

export function requiredBlocks(template: TemplateType): Block[] {
  return TEMPLATE_BLOCKS[template];
}

export function emptyForm(template: TemplateType = "article"): StudioForm {
  const blocks = Object.fromEntries(BLOCKS.map((b) => [b, false])) as Record<Block, boolean>;
  for (const b of requiredBlocks(template)) blocks[b] = true;
  return {
    template_type: template,
    category: "buyer",
    title_en: "",
    title_bn: "",
    excerpt_en: "",
    excerpt_bn: "",
    content_md_en: "",
    content_md_bn: "",
    slug: "",
    blocks,
    cover: { alt_en: "", alt_bn: "" },
    video: { original_url: "", aspect_ratio: null, duration_label: "" },
    attribution: { creator_name: "", creator_name_bn: "", creator_url: "", disclaimer_en: "", disclaimer_bn: "" },
    riskNote: { type: "warning", text_en: "", text_bn: "" },
    seo: { meta_title_en: "", meta_title_bn: "", meta_desc_en: "", meta_desc_bn: "", keywords: "" },
  };
}

/** Nothing typed in a block that a save would refuse empty. */
function isBlankBlock(form: StudioForm, block: Block): boolean {
  if (block === "video") return !form.video.original_url.trim();
  if (block === "attribution") return !Object.values(form.attribution).some((value) => value.trim());
  return false;
}

/**
 * Switching template turns on what it needs. A block only the old template needed, and nobody
 * filled in, goes off again: left on, it refuses every save. Filled blocks stay.
 */
export function withTemplate(form: StudioForm, template: TemplateType): StudioForm {
  const blocks = { ...form.blocks };
  for (const b of requiredBlocks(form.template_type)) if (isBlankBlock(form, b)) blocks[b] = false;
  for (const b of requiredBlocks(template)) blocks[b] = true;
  return { ...form, template_type: template, blocks };
}

const s = (value: string | null | undefined) => value ?? "";

export function formFromPost(post: ContentPost): StudioForm {
  const form = emptyForm(post.template_type);
  return {
    ...form,
    category: post.category,
    title_en: s(post.title_en),
    title_bn: s(post.title_bn),
    excerpt_en: s(post.excerpt_en),
    excerpt_bn: s(post.excerpt_bn),
    content_md_en: s(post.content_md_en),
    content_md_bn: s(post.content_md_bn),
    slug: s(post.slug),
    blocks: {
      cover: Boolean(post.cover_image) || form.blocks.cover,
      video: Boolean(post.video) || form.blocks.video,
      attribution: Boolean(post.attribution) || form.blocks.attribution,
      riskNote: Boolean(post.risk_note),
      seo: Boolean(post.seo),
    },
    cover: { alt_en: s(post.cover_image?.alt_en), alt_bn: s(post.cover_image?.alt_bn) },
    video: post.video
      ? { original_url: post.video.original_url, aspect_ratio: post.video.aspect_ratio, duration_label: s(post.video.duration_label) }
      : form.video,
    attribution: post.attribution
      ? {
          creator_name: s(post.attribution.creator_name),
          creator_name_bn: s(post.attribution.creator_name_bn),
          creator_url: s(post.attribution.creator_url),
          disclaimer_en: s(post.attribution.disclaimer_en),
          disclaimer_bn: s(post.attribution.disclaimer_bn),
        }
      : form.attribution,
    riskNote: post.risk_note ? { ...post.risk_note } : form.riskNote,
    seo: post.seo
      ? {
          meta_title_en: s(post.seo.meta_title_en),
          meta_title_bn: s(post.seo.meta_title_bn),
          meta_desc_en: s(post.seo.meta_desc_en),
          meta_desc_bn: s(post.seo.meta_desc_bn),
          keywords: (post.seo.keywords ?? []).join(", "),
        }
      : form.seo,
  };
}

// ─── Slugs ─────────────────────────────────────────────────────────────────

/** "Check a Rent Deed (2026)" → "check-a-rent-deed-2026". Bangla-only titles give "". */
export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/, "");
}

export type SlugProblem = "export" | "invalid" | null;

export function slugProblem(slug: string): SlugProblem {
  if (!slug) return null;
  if (slug === "export") return "export";
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= LIMITS.slug ? null : "invalid";
}

/** The slug is fixed once the post has been live, even if it is a draft again now. */
export function isSlugLocked(post: Pick<ContentPost, "published_at"> | null | undefined): boolean {
  return Boolean(post?.published_at);
}

// ─── Field checks ──────────────────────────────────────────────────────────

const trim = (value: string) => value.trim();
const orNull = (value: string) => (trim(value) ? trim(value) : null);

export function isVideoUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.replace(/^(www|m|web)\./, "");
    return ["youtube.com", "youtu.be", "youtube-nocookie.com", "facebook.com", "fb.watch"].includes(host);
  } catch {
    return false;
  }
}

/** The shape the API gives a link when the editor picked none: upright for Shorts and Reels (its video-url.parser). */
export function usualAspectRatio(url: string): VideoAspectRatio {
  try {
    const { hostname, pathname } = new URL(url.trim());
    const host = hostname.replace(/^(www|m)\./, "");
    return (host === "youtube.com" && pathname.startsWith("/shorts/")) || (host === "facebook.com" && pathname.startsWith("/reel/")) ? "9:16" : "16:9";
  } catch {
    return "16:9";
  }
}

/** A new link brings its own shape, unless the editor had chosen another one than the old link's. */
export function withVideoUrl(form: StudioForm, original_url: string): StudioForm {
  const { video } = form;
  const chosen = video.aspect_ratio !== null && video.aspect_ratio !== usualAspectRatio(video.original_url);
  return { ...form, video: { ...video, original_url, aspect_ratio: chosen ? video.aspect_ratio : null } };
}

export function isHttpsUrl(url: string): boolean {
  try {
    return new URL(url.trim()).protocol === "https:";
  } catch {
    return false;
  }
}

export function keywordList(raw: string): string[] {
  return raw
    .split(",")
    .map(trim)
    .filter(Boolean)
    .filter((word, index, all) => all.findIndex((w) => w.toLowerCase() === word.toLowerCase()) === index)
    .slice(0, LIMITS.keywords);
}

export type FieldProblem =
  | "title_en"
  | "title_bn"
  | "video_url"
  | "creator_name"
  | "creator_url"
  | "risk_text_en"
  | "risk_text_bn"
  | "slug";

/**
 * What must be fixed before any save, draft included. The server checks the
 * same rules; checking here first keeps a typo from costing a round trip.
 * Whether the post may go live is a separate question (publishProblems).
 */
export function fieldProblems(form: StudioForm, slugLocked: boolean): FieldProblem[] {
  const out: FieldProblem[] = [];
  if (!trim(form.title_en)) out.push("title_en");
  if (!trim(form.title_bn)) out.push("title_bn");
  if (form.blocks.video && !isVideoUrl(form.video.original_url)) out.push("video_url");
  if (form.blocks.attribution) {
    if (!trim(form.attribution.creator_name)) out.push("creator_name");
    if (trim(form.attribution.creator_url) && !isHttpsUrl(form.attribution.creator_url)) out.push("creator_url");
  }
  if (form.blocks.riskNote) {
    if (!trim(form.riskNote.text_en)) out.push("risk_text_en");
    if (!trim(form.riskNote.text_bn)) out.push("risk_text_bn");
  }
  if (!slugLocked && slugProblem(trim(form.slug))) out.push("slug");
  return out;
}

/** The editor's own words in one piece, to keep before loading someone else's version over them. */
export function formText(form: StudioForm): string {
  return [form.title_en, form.excerpt_en, form.content_md_en, form.title_bn, form.excerpt_bn, form.content_md_bn]
    .map(trim)
    .filter(Boolean)
    .join("\n\n");
}

// ─── Request bodies ────────────────────────────────────────────────────────

function videoInput(form: StudioForm): ContentVideoInput {
  const duration = trim(form.video.duration_label).slice(0, LIMITS.duration);
  return {
    original_url: trim(form.video.original_url),
    ...(form.video.aspect_ratio ? { aspect_ratio: form.video.aspect_ratio } : {}),
    ...(duration ? { duration_label: duration } : {}),
  };
}

function attributionInput(form: StudioForm): ContentAttribution {
  const a = form.attribution;
  return {
    creator_name: trim(a.creator_name),
    creator_name_bn: orNull(a.creator_name_bn),
    creator_url: orNull(a.creator_url),
    disclaimer_en: orNull(a.disclaimer_en),
    disclaimer_bn: orNull(a.disclaimer_bn),
  };
}

function riskNoteInput(form: StudioForm): ContentRiskNote {
  return { type: form.riskNote.type, text_en: trim(form.riskNote.text_en), text_bn: trim(form.riskNote.text_bn) };
}

function seoInput(form: StudioForm): ContentSeo {
  return {
    meta_title_en: orNull(form.seo.meta_title_en),
    meta_title_bn: orNull(form.seo.meta_title_bn),
    meta_desc_en: orNull(form.seo.meta_desc_en),
    meta_desc_bn: orNull(form.seo.meta_desc_bn),
    keywords: keywordList(form.seo.keywords),
  };
}

/** The parts every save carries, create or update. */
function commonFields(form: StudioForm) {
  return {
    category: form.category,
    template_type: form.template_type,
    title_en: trim(form.title_en),
    title_bn: trim(form.title_bn),
    excerpt_en: orNull(form.excerpt_en),
    excerpt_bn: orNull(form.excerpt_bn),
    content_md_en: orNull(form.content_md_en),
    content_md_bn: orNull(form.content_md_bn),
  };
}

/**
 * A create. Never a cover (1908): that goes up with the media upload once the
 * post exists. Never "published" either: the Studio creates a draft and
 * publishes with a PATCH, so a cover can be uploaded in between.
 */
export function createInput(form: StudioForm): ContentCreateInput {
  const slug = trim(form.slug) || slugify(form.title_en);
  return {
    ...commonFields(form),
    status: "draft",
    ...(slug ? { slug } : {}),
    ...(form.blocks.video ? { video: videoInput(form) } : {}),
    ...(form.blocks.attribution ? { attribution: attributionInput(form) } : {}),
    ...(form.blocks.riskNote ? { risk_note: riskNoteInput(form) } : {}),
    ...(form.blocks.seo ? { seo: seoInput(form) } : {}),
  };
}

/**
 * A PATCH against the post as the server last returned it. Each optional
 * object is sent whole (the server replaces it), or `null` when the editor
 * switched a block off that the post still has.
 *
 * The cover is sent only to change its alt text or remove it. A new file goes
 * through the media upload instead, so `coverFileChosen` leaves it out here.
 */
export function updateInput(
  form: StudioForm,
  post: ContentPost,
  options: { coverFileChosen?: boolean } = {},
): ContentUpdateInput {
  const out: ContentUpdateInput = { version: post.version, ...commonFields(form) };
  const slug = trim(form.slug);
  if (!isSlugLocked(post) && slug && slug !== post.slug) out.slug = slug;

  out.video = form.blocks.video ? videoInput(form) : null;
  out.attribution = form.blocks.attribution ? attributionInput(form) : null;
  out.risk_note = form.blocks.riskNote ? riskNoteInput(form) : null;
  out.seo = form.blocks.seo ? seoInput(form) : null;
  // Sending null for a block the post never had changes nothing; leave it out.
  if (!post.video && out.video === null) delete out.video;
  if (!post.attribution && out.attribution === null) delete out.attribution;
  if (!post.risk_note && out.risk_note === null) delete out.risk_note;
  if (!post.seo && out.seo === null) delete out.seo;

  if (post.cover_image && !form.blocks.cover) out.cover_image = null;
  else if (post.cover_image && !options.coverFileChosen) {
    const alt_en = orNull(form.cover.alt_en);
    const alt_bn = orNull(form.cover.alt_bn);
    if (alt_en !== (post.cover_image.alt_en ?? null) || alt_bn !== (post.cover_image.alt_bn ?? null)) {
      const cover: ContentCoverImage = { url: post.cover_image.url, public_id: post.cover_image.public_id, alt_en, alt_bn };
      out.cover_image = cover;
    }
  }
  return out;
}

// ─── Readiness and preview ─────────────────────────────────────────────────

/**
 * What the post still needs before it can go live, judged on the form as it
 * stands. A cover file picked but not yet uploaded counts: it goes up before
 * the publish step.
 */
export function formPublishProblems(form: StudioForm, opts: { hasCover: boolean }): PublishProblem[] {
  return publishProblems({
    template_type: form.template_type,
    content_md_en: form.content_md_en,
    content_md_bn: form.content_md_bn,
    attribution: form.blocks.attribution ? { creator_name: form.attribution.creator_name } : null,
    cover_image: form.blocks.cover && opts.hasCover ? ({} as ContentCoverImage) : null,
    video: form.blocks.video && trim(form.video.original_url) ? {} : null,
  });
}

/**
 * The preview's guide, built the way the public site builds a Portal guide
 * (guideFromContent), so the preview is sanitised by the same code.
 *
 * The player only ever uses the server's `embed_url`. A video the editor has
 * changed but not saved has none yet, so the preview shows a placeholder card
 * instead (`videoPending`).
 */
export function previewGuide(
  form: StudioForm,
  post: ContentPost | null,
  coverPreviewUri: string | null,
  untitled = "Untitled",
): { guide: PropertyGuide | null; videoPending: boolean } {
  const savedVideo = post?.video && form.blocks.video && post.video.original_url === trim(form.video.original_url) ? post.video : null;
  const coverUrl = form.blocks.cover ? coverPreviewUri ?? post?.cover_image?.url ?? null : null;
  const guide = guideFromContent({
    id: post?.id ?? "preview",
    slug: trim(form.slug) || slugify(form.title_en) || "preview",
    category: form.category,
    template_type: form.template_type,
    title_en: trim(form.title_en) || untitled,
    title_bn: trim(form.title_bn),
    excerpt_en: form.excerpt_en,
    excerpt_bn: form.excerpt_bn,
    content_md_en: form.content_md_en,
    content_md_bn: form.content_md_bn,
    cover_image: coverUrl ? { url: coverUrl, alt_en: form.cover.alt_en, alt_bn: form.cover.alt_bn } : null,
    video: savedVideo ? { ...savedVideo, aspect_ratio: form.video.aspect_ratio ?? savedVideo.aspect_ratio } : null,
    attribution: form.blocks.attribution ? attributionInput(form) : null,
    risk_note: form.blocks.riskNote ? riskNoteInput(form) : null,
    seo: form.blocks.seo ? seoInput(form) : null,
    published_at: post?.published_at ?? null,
    updated_at: post?.updated_at ?? null,
  });
  // A picked file is a local blob: or file: address, which guideFromContent
  // rightly refuses for the public site. The preview may show it.
  if (guide && coverUrl && !guide.coverImage) {
    guide.coverImage = { url: coverUrl, alt: form.cover.alt_en || undefined, altBn: form.cover.alt_bn || undefined };
    guide.imageUrl = coverUrl;
  }
  return { guide, videoPending: form.blocks.video && !savedVideo && Boolean(trim(form.video.original_url)) };
}
