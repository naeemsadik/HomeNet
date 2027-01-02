import { sanitizeMarkdown } from "@/lib/safeMarkdown";
import { isSafeLinkUrl } from "@/lib/safeUrl";
import { CONTENT_CATEGORIES, RISK_NOTE_TYPES, type ContentCategory } from "@/features/content/types/content";
import type { GuideCategory, GuideCoverImage, GuideRiskNote, GuideTopic, PropertyGuide } from "../types/news";
import { parseGuideVideo } from "./guideVideo";

/**
 * A guide from the Content Portal (`/v1/guides`, `/v1/guides/:slug` or
 * `/v1/guides/export`), in the shape the guide screens already use.
 *
 * Everything here is checked, because an editor typed it: markdown is
 * sanitised, links and images must be https on a host we expect, and every
 * other field is kept as a plain string that React renders as text.
 * A record missing its slug or English title is dropped.
 */

/** The API's six categories against the site's. "news" has no category of its own here, so it is filed as Market and tagged for the News tab. */
const CATEGORY: Record<ContentCategory, { category: GuideCategory; topics: GuideTopic[] }> = {
  buyer: { category: "Buying", topics: ["buysell"] },
  seller: { category: "Selling", topics: ["buysell"] },
  renter: { category: "Renting", topics: ["rent"] },
  legal: { category: "Legal", topics: ["legal"] },
  market_trends: { category: "Market", topics: ["news"] },
  news: { category: "Market", topics: ["news"] },
};

/** Covers come only from the media upload, which stores them on Cloudinary. */
const COVER_HOSTS = ["res.cloudinary.com"];
/** The API refuses slugs without English letters or digits; this also keeps the path one segment. */
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,199}$/i;
const WORDS_PER_MINUTE = 200;

type Raw = Record<string, unknown>;

const str = (value: unknown): string | undefined => (typeof value === "string" && value.trim() ? value.trim() : undefined);

function coverFrom(raw: unknown): GuideCoverImage | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  const url = str(r.url);
  if (!url || !isSafeLinkUrl(url)) return null;
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || !COVER_HOSTS.includes(parsed.hostname)) return null;
  return { url, alt: str(r.alt_en), altBn: str(r.alt_bn) };
}

function riskNoteFrom(raw: unknown): GuideRiskNote | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Raw;
  const type = r.type as GuideRiskNote["type"];
  const text = str(r.text_en);
  const textBn = str(r.text_bn);
  return (RISK_NOTE_TYPES as readonly string[]).includes(type) && text && textBn ? { type, text, textBn } : undefined;
}

/** "N min read" from the longer body; a guide with no body (a video, a photo story) reads in a minute. */
function readTime(en: string, bn: string): string {
  const words = Math.max(en.split(/\s+/).filter(Boolean).length, bn.split(/\s+/).filter(Boolean).length);
  return `${Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min read`;
}

export function guideFromContent(raw: unknown): PropertyGuide | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  const slug = str(r.slug);
  const title = str(r.title_en);
  const category = r.category as ContentCategory;
  if (!slug || !SLUG_RE.test(slug) || !title || !(CONTENT_CATEGORIES as readonly string[]).includes(category)) return null;

  const bodyEn = sanitizeMarkdown(typeof r.content_md_en === "string" ? r.content_md_en : "").trim();
  const bodyBn = sanitizeMarkdown(typeof r.content_md_bn === "string" ? r.content_md_bn : "").trim();
  const attribution = r.attribution && typeof r.attribution === "object" ? (r.attribution as Raw) : null;
  const seo = r.seo && typeof r.seo === "object" ? (r.seo as Raw) : null;
  const keywords = Array.isArray(seo?.keywords) ? seo.keywords.map(str).filter((k): k is string => Boolean(k)).slice(0, 20) : [];
  const cover = coverFrom(r.cover_image);
  const video = r.video && typeof r.video === "object"
    ? parseGuideVideo({
        ...(r.video as Raw),
        creator_name: attribution?.creator_name,
        creator_name_bn: attribution?.creator_name_bn,
        creator_url: attribution?.creator_url,
        disclaimer: attribution?.disclaimer_en,
        disclaimer_bn: attribution?.disclaimer_bn,
      })
    : undefined;
  const { category: guideCategory, topics } = CATEGORY[category];

  return {
    id: str(r.id) ?? slug,
    slug,
    category: guideCategory,
    topics,
    title,
    titleBn: str(r.title_bn),
    seoTitle: str(seo?.meta_title_en),
    seoDescription: str(seo?.meta_desc_en),
    seoTitleBn: str(seo?.meta_title_bn),
    seoDescriptionBn: str(seo?.meta_desc_bn),
    excerpt: str(r.excerpt_en) ?? "",
    excerptBn: str(r.excerpt_bn),
    readTime: readTime(bodyEn, bodyBn),
    imageUrl: cover?.url ?? null,
    coverImage: cover,
    publishedAt: str(r.published_at) ?? null,
    updatedAt: str(r.updated_at) ?? null,
    href: `/guides/${slug}`,
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: keywords,
    // Empty string and null mean different things to the guide page: null is
    // "this guide has no text", which a video-only post really has not.
    contentMarkdown: bodyEn || null,
    contentMarkdownBn: bodyBn || null,
    author: null,
    riskNote: riskNoteFrom(r.risk_note),
    video,
    origin: "api",
  };
}

/** The API's guides merged with the bundled ones: on a shared slug the API's copy wins. */
export function mergeGuides(apiGuides: PropertyGuide[], bundled: PropertyGuide[]): PropertyGuide[] {
  const taken = new Set(apiGuides.map((guide) => guide.slug));
  return [...apiGuides, ...bundled.filter((guide) => !taken.has(guide.slug))];
}
