import type { FaqEntry } from "@/lib/schema";
import { z } from "@/lib/zod";
import { isSafeLinkUrl } from "@/lib/safeUrl";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { loadGuideBody, type LoadedGuideBody } from "@/content/lawGuides/load";
import type {
  FetchPropertyGuidesParams,
  GuideCategory,
  GuideOffice,
  GuideSource,
  GuideTopic,
  PropertyGuide,
  PropertyGuideList,
} from "../types/news";
import { ApiError } from "@/services/apiClient";
import { getPublicGuide, listPublicGuides, MAX_PAGE_SIZE } from "@/services/contentApi";
import { resolveGuideImage } from "../utils/guideImageStrategy";
import { guideFromContent, mergeGuides } from "../utils/contentGuide";
import { parseGuideVideo } from "../utils/guideVideo";

/**
 * Normalizes category string to TitleCase GuideCategory enum.
 */
function normalizeCategory(rawCat?: string | null): GuideCategory {
  if (!rawCat) return "Market";
  const map: Record<string, GuideCategory> = {
    market: "Market",
    buying: "Buying",
    renting: "Renting",
    selling: "Selling",
    legal: "Legal",
    ownership: "Ownership",
    investment: "Investment",
    developments: "Developments",
  };
  return map[rawCat.toLowerCase()] || "Market";
}

// z.object drops any key it does not list: a field added to normalizeGuide has
// to be added here too, or it never reaches a screen.
const guideSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  category: z.enum([
    "Market",
    "Buying",
    "Renting",
    "Selling",
    "Legal",
    "Ownership",
    "Investment",
    "Developments",
  ]),
  title: z.string().min(1),
  titleBn: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  excerpt: z.string(),
  excerptBn: z.string().optional(),
  readTime: z.string(),
  imageUrl: z.string().nullable(),
  publishedAt: z.string().nullable(),
  updatedAt: z.string().nullable().optional(),
  href: z.string().min(1),
  sourceType: z.enum(["internal", "rss"]),
  sourceName: z.string().nullable().optional(),
  sourceUrl: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  tagsBn: z.array(z.string()).optional(),
  contentMarkdown: z.string().nullable().optional(),
  contentMarkdownBn: z.string().nullable().optional(),
  author: z
    .object({
      name: z.string().min(1),
      role: z.string().optional(),
      avatarUrl: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  faq: z
    .array(z.object({ question: z.string(), answer: z.string(), questionBn: z.string().optional(), answerBn: z.string().optional() }))
    .optional(),
  topics: z.array(z.enum(["news", "rent", "legal", "buysell", "tax"])).optional(),
  // normalizeSources and normalizeOffice have already checked the addresses.
  sources: z
    .array(
      z.object({
        title: z.string().min(1),
        titleBn: z.string().optional(),
        publisher: z.string().min(1),
        publisherBn: z.string().optional(),
        author: z.string().optional(),
        url: z.string(),
        kind: z.enum(["official", "article"]),
      }),
    )
    .optional(),
  confirmWith: z.object({ name: z.string().min(1), nameBn: z.string().min(1), url: z.string() }).optional(),
  related: z.array(z.string()).optional(),
  // parseGuideVideo has already checked the addresses.
  video: z
    .object({
      platform: z.enum(["facebook", "youtube"]),
      originalUrl: z.string(),
      embedUrl: z.string(),
      aspectRatio: z.enum(["9:16", "16:9"]),
      creatorName: z.string().min(1),
      creatorNameBn: z.string().optional(),
      creatorUrl: z.string().optional(),
      durationLabel: z.string().optional(),
    })
    .optional(),
}) satisfies z.ZodType<PropertyGuide>;

/**
 * Normalizes a live API guide and checks the result, so a malformed record
 * is dropped instead of reaching the guide screens with missing fields.
 */
export function parseGuide(raw: unknown): PropertyGuide | null {
  if (!raw || typeof raw !== "object") return null;
  const result = guideSchema.safeParse(normalizeGuide(raw));
  return result.success ? result.data : null;
}

/** An in-app route ("/guides/…") or an external URL with a safe scheme; anything else is dropped. */
function safeHref(href: unknown): string | null {
  if (typeof href !== "string" || !href) return null;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  return isSafeLinkUrl(href) ? href : null;
}

/**
 * Normalizes backend snake_case guide payload to the frontend PropertyGuide interface.
 */
// The payload is untyped on purpose: parseGuide checks the result against guideSchema.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeGuide(raw: any): PropertyGuide {
  const sourceType = (raw.source_type || raw.sourceType || "internal") as "internal" | "rss";
  const id = String(raw.id);
  const slug = String(raw.slug || raw.id);
  const category = normalizeCategory(raw.category);
  const title = raw.title || "";
  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const rawImageUrl = raw.image_url || raw.imageUrl || null;
  const sourceUrl = safeHref(raw.source_url ?? raw.sourceUrl);

  // Resolve editorial photography separate from content:
  // - external RSS never scrapes publisher images (uses reliable category/topic editorial photos)
  // - in-house guides use explicit imageUrl if present, otherwise resolve tailored photo
  const imageUrl = resolveGuideImage({
    id,
    slug,
    category,
    title,
    tags,
    sourceType,
    imageUrl: sourceType === "rss" ? null : rawImageUrl,
  });

  const author = raw.author && (raw.author.name || raw.author.full_name)
    ? {
        name: raw.author.name || raw.author.full_name,
        role: raw.author.role ?? undefined,
        avatarUrl: raw.author.avatar_url || raw.author.avatarUrl,
      }
    : raw.author_name
      ? {
          name: raw.author_name,
          role: raw.author_role || undefined,
          avatarUrl: null,
        }
      : null;

  return {
    id,
    slug,
    category,
    title,
    titleBn: raw.title_bn ?? raw.titleBn ?? undefined,
    seoTitle: raw.seo_title ?? raw.seoTitle ?? undefined,
    seoDescription: raw.seo_description ?? raw.seoDescription ?? undefined,
    excerpt: raw.excerpt || "",
    excerptBn: raw.excerpt_bn ?? raw.excerptBn ?? undefined,
    readTime: raw.read_time || raw.readTime || "4 min read",
    imageUrl,
    publishedAt: raw.published_at || raw.publishedAt || null,
    updatedAt: raw.updated_at || raw.updatedAt || null,
    href:
      safeHref(raw.href) ??
      (sourceType === "rss" ? (sourceUrl ?? "#") : `/guides/${slug}`),
    sourceType,
    sourceName: raw.source_name ?? raw.sourceName ?? null,
    sourceUrl,
    tags,
    tagsBn: Array.isArray(raw.tags_bn ?? raw.tagsBn) ? (raw.tags_bn ?? raw.tagsBn) : undefined,
    contentMarkdown: raw.content_markdown ?? raw.contentMarkdown ?? null,
    contentMarkdownBn: raw.content_markdown_bn ?? raw.contentMarkdownBn ?? null,
    author,
    faq: normalizeFaq(raw.faq),
    topics: Array.isArray(raw.topics) ? raw.topics.filter((topic: unknown) => TOPICS.has(topic as GuideTopic)) : undefined,
    sources: normalizeSources(raw.sources),
    confirmWith: normalizeOffice(raw.confirm_with ?? raw.confirmWith),
    related: Array.isArray(raw.related) ? raw.related.filter((slug: unknown) => typeof slug === "string") : undefined,
    video: parseGuideVideo(raw.video),
  };
}

const TOPICS = new Set<GuideTopic>(["news", "rent", "legal", "buysell", "tax"]);

/** The credited pages, without any whose link we would not open. */
function normalizeSources(raw: unknown): GuideSource[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const sources = (raw as GuideSource[]).filter((source) => source?.title && source.publisher && isSafeLinkUrl(source.url));
  return sources.length ? sources : undefined;
}

function normalizeOffice(raw: unknown): GuideOffice | undefined {
  const office = raw as GuideOffice | null | undefined;
  return office?.name && office.nameBn && isSafeLinkUrl(office.url) ? office : undefined;
}

/**
 * FAQ entries, kept only when they are complete.
 *
 * This builds the page's FAQPage markup, and Google rejects a Question with
 * an empty answer, so a half-filled entry is worse than none. Whatever the
 * backend starts sending here is unvalidated, so it is checked rather than
 * trusted.
 */
function normalizeFaq(raw: unknown): FaqEntry[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const entries = raw
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === "object")
    .map((entry) => {
      const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
      const questionBn = text(entry.questionBn ?? entry.question_bn);
      const answerBn = text(entry.answerBn ?? entry.answer_bn);
      // Bangla only as a pair, so a reader never gets a Bangla question with an English answer.
      return {
        question: text(entry.question),
        answer: text(entry.answer),
        ...(questionBn && answerBn ? { questionBn, answerBn } : {}),
      };
    })
    .filter((entry) => entry.question && entry.answer);
  return entries.length ? entries : undefined;
}

/**
 * Filters the in-memory curated guides for zero-latency local fallback.
 */
function filterCuratedGuides(params: FetchPropertyGuidesParams): PropertyGuideList {
  return filterGuides(CURATED_PROPERTY_GUIDES.map(normalizeGuide), params);
}

/** Filters and pages a guide list the way the archive asks for it. */
function filterGuides(all: PropertyGuide[], params: FetchPropertyGuidesParams): PropertyGuideList {
  let filtered = all;

  if (params.category && params.category !== "All") {
    filtered = filtered.filter(
      (item) => item.category.toLowerCase() === params.category!.toLowerCase(),
    );
  }

  if (params.sourceType) {
    filtered = filtered.filter((item) => item.sourceType === params.sourceType);
  }

  if (params.search && params.search.trim()) {
    const q = params.search.toLowerCase().trim();
    filtered = filtered.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.titleBn && item.titleBn.toLowerCase().includes(q)) ||
        item.excerpt.toLowerCase().includes(q) ||
        (item.excerptBn && item.excerptBn.toLowerCase().includes(q)) ||
        item.tags?.some((t) => t.toLowerCase().includes(q)) ||
        item.tagsBn?.some((t) => t.toLowerCase().includes(q)),
    );
  }

  const page = Math.max(1, params.page || 1);
  const limit = Math.max(1, params.limit || 10);
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const items = filtered.slice(startIndex, startIndex + limit);

  return {
    items,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Guides come from two places: the bundled list (content/curatedGuides) and
 * the Content Portal API (`/v1/guides`). Both are shown, and on a shared slug
 * the API's copy wins.
 *
 * Production does not have the route until the API's content release is
 * deployed there, and answers 404 with code 1002 ("Cannot GET"). The first
 * such answer turns the API off for the rest of the visit, so a reader's
 * console gets one 404, not one per page.
 */
let guidesRouteMissing = false;
const ROUTE_MISSING = 1002;

function isRouteMissing(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404 && error.errorCode === ROUTE_MISSING;
}

/** For tests: forget that the route was missing. */
export function resetGuidesRouteCheck(): void {
  guidesRouteMissing = false;
}

/** 20 pages of 50 is 1,000 guides: a stop if `total_pages` is ever wrong. */
const MAX_LIST_PAGES = 20;

/**
 * Every published guide from the API, newest first. Lists carry no article text. None when the API
 * has no such route yet. Any other failure is thrown, so React Query keeps the guides it is already
 * showing instead of replacing them with a shorter list that looks complete.
 */
async function apiGuideCards(): Promise<PropertyGuide[]> {
  if (guidesRouteMissing) return [];
  const guides: PropertyGuide[] = [];
  try {
    for (let page = 1, last = 1; page <= last && page <= MAX_LIST_PAGES; page += 1) {
      const answer = await listPublicGuides({ limit: MAX_PAGE_SIZE, page });
      last = Number(answer.total_pages) || 1;
      guides.push(...answer.items.map(guideFromContent).filter((guide): guide is PropertyGuide => guide !== null));
    }
  } catch (error) {
    if (!isRouteMissing(error)) throw error;
    guidesRouteMissing = true;
    return [];
  }
  return guides;
}

/**
 * Fetches the property guides and news feed: the API's guides merged with the
 * bundled ones, then filtered and paged here, because the public API pages but
 * does not search. Rejects when the API fails; usePropertyGuides is seeded
 * with the bundled guides, so readers still have a list.
 */
export async function fetchPropertyGuides(
  options?: FetchPropertyGuidesParams | number,
): Promise<PropertyGuideList> {
  const params: FetchPropertyGuidesParams =
    typeof options === "number" ? { limit: options } : options || {};
  const bundled = CURATED_PROPERTY_GUIDES.map(normalizeGuide);
  if (params.sourceType === "rss") return filterGuides(bundled, params);
  return filterGuides(mergeGuides(await apiGuideCards(), bundled), params);
}

/**
 * Fetches a single property guide by its slug: the API's copy when it has
 * one, else the bundled one with its article text.
 *
 * Null means the guide does not exist. When the API could not say (a timeout,
 * a 5xx) and there is no bundled copy, this rejects, so the reader gets
 * "try again" rather than "not found".
 */
export async function fetchPropertyGuideBySlug(
  slug: string,
): Promise<PropertyGuide | null> {
  if (!slug) return null;
  const bundled = curatedGuideBySlug(slug);

  if (!guidesRouteMissing) {
    try {
      const guide = guideFromContent(await getPublicGuide(slug));
      if (guide) return guide;
    } catch (error) {
      if (isRouteMissing(error)) guidesRouteMissing = true;
      // A 404 (code 1900) is "no such published guide": the bundled list may still have it.
      const unknown = !(error instanceof ApiError) || error.status !== 404;
      if (unknown && !bundled) throw error;
    }
  }

  return bundled ? withGuideBody(bundled, await loadGuideBody(slug)) : null;
}

/** The bundled list with the API guides the build exported, as the archive's first render. */
export function seededGuideList(params: FetchPropertyGuidesParams, apiGuides: PropertyGuide[] | undefined): PropertyGuideList {
  if (!apiGuides?.length || params.sourceType === "rss") return filterCuratedGuides(params);
  return filterGuides(mergeGuides(apiGuides, CURATED_PROPERTY_GUIDES.map(normalizeGuide)), params);
}

/** A guide from the bundled list with the part that is loaded on its own page only. */
export function withGuideBody(guide: PropertyGuide, body: LoadedGuideBody | null | undefined): PropertyGuide {
  return body ? { ...guide, ...body } : guide;
}

/**
 * The bundled copy of the guide list, filtered and paginated the same way the
 * API response would be.
 *
 * `usePropertyGuides` seeds React Query with this. A query function does not
 * run during the static export, so without a seed the archive rendered its
 * empty state into the HTML and the export carried no link to any guide —
 * leaving every guide reachable only through the sitemap for the crawlers
 * that do not run JavaScript, which is most of the AI answer engines.
 */
export function curatedGuideList(params: FetchPropertyGuidesParams): PropertyGuideList {
  return filterCuratedGuides(params);
}

/** The bundled copy of a guide, or null. The guides in content/lawGuides have no article text here. */
export function curatedGuideBySlug(slug: string): PropertyGuide | null {
  const fallback = CURATED_PROPERTY_GUIDES.find((g) => g.slug === slug);
  return fallback ? normalizeGuide(fallback) : null;
}

