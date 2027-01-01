import type { FaqEntry } from "@/lib/schema";
/**
 * Editorial and market content for HomeNet guides & news.
 *
 * Supports both:
 * - Tier 1: In-house curated property & legal guides (`sourceType: "internal"`)
 * - Tier 2: Syndicated market news from Bangladesh publishers (`sourceType: "rss"`)
 */
export type GuideCategory =
  | "Market"
  | "Buying"
  | "Renting"
  | "Selling"
  | "Legal"
  | "Ownership"
  | "Investment"
  | "Developments";

export type GuideSourceType = "internal" | "rss";

/** What a guide is about, for the tabs. A guide can be in several, unlike `category`. */
export type GuideTopic = "news" | "rent" | "legal" | "buysell" | "tax";

/** A page the guide is based on. Shown with its publisher, so credit goes where it belongs. */
export interface GuideSource {
  title: string;
  titleBn?: string;
  publisher: string;
  publisherBn?: string;
  /** The named writer of an article or maker of a video, when the page gives one. */
  author?: string;
  url: string;
  /** "official" is the law itself or a government office; "article" is someone else's reporting. */
  kind: "official" | "article";
}

/** The office a reader should check with before acting. */
export interface GuideOffice {
  name: string;
  nameBn: string;
  url: string;
}

export interface GuideAuthor {
  name: string;
  role?: string;
  avatarUrl?: string | null;
}

/**
 * Another creator's video shown at the top of a guide, through the platform's
 * own player. We never host the file. `parseGuideVideo` checks the addresses.
 */
export interface GuideVideoEmbed {
  platform: "facebook" | "youtube";
  /** The video's own page: the credit links here. */
  originalUrl: string;
  /** The platform's player page. Width and height are set when it is shown. */
  embedUrl: string;
  aspectRatio: "9:16" | "16:9";
  /** Left out when the editor credited nobody: the credit line then names the platform only. */
  creatorName?: string;
  creatorNameBn?: string;
  creatorUrl?: string;
  /** e.g. "0:21" */
  durationLabel?: string;
  /** The editor's note about the video (the API's `attribution.disclaimer_*`). Plain text. */
  disclaimer?: string;
  disclaimerBn?: string;
}

/** A cover the editor uploaded. Only guides from the Content Portal carry one. */
export interface GuideCoverImage {
  url: string;
  alt?: string;
  altBn?: string;
}

/** A short boxed note an editor adds to a guide. Plain text, never markup. */
export interface GuideRiskNote {
  type: "warning" | "legal_notice" | "tip";
  text: string;
  textBn: string;
}

export interface PropertyGuide {
  id: string;
  slug: string;
  category: GuideCategory;
  title: string;
  /** Optional Bengali title for native reader localization. */
  titleBn?: string;
  /**
   * A shorter title for the <title> tag, when the editorial headline is too
   * long for a search result. Google truncates around 60 characters, and
   * " - HomeNet BD" costs 13 of them. The on-page heading still uses `title`.
   */
  seoTitle?: string;
  /**
   * A shorter meta description, when the excerpt runs past the ~160
   * characters a search result shows. The page and the guide cards still
   * show `excerpt`.
   */
  seoDescription?: string;
  excerpt: string;
  /** Optional Bengali excerpt. */
  excerptBn?: string;
  /** Human-readable, e.g. "5 min read". */
  readTime: string;
  /** Absolute URL. Null renders the neutral placeholder, never a stock photo. */
  imageUrl: string | null;
  /** ISO 8601. Null hides the date rather than inventing one. */
  publishedAt: string | null;
  /** ISO 8601. When the content (and any figures in it) was last checked. */
  updatedAt?: string | null;
  /** In-app route or external URL. */
  href: string;
  /** Whether the guide is an in-house HomeNet guide or syndicated via external RSS. */
  sourceType: GuideSourceType;
  /** Name of the publisher or author (e.g. "HomeNet Editorial", "The Business Standard"). */
  sourceName?: string | null;
  /** Original canonical external URL for syndicated RSS entries. */
  sourceUrl?: string | null;
  /** Optional topic tags for search and categorization. */
  tags?: string[];
  /** Optional localized Bengali topic tags. */
  tagsBn?: string[];
  /** Full markdown content for in-house guides. */
  contentMarkdown?: string | null;
  /** Optional localized Bengali markdown content. */
  contentMarkdownBn?: string | null;
  /** Author information. */
  author?: GuideAuthor | null;
  /**
   * Direct-answer questions rendered at the end of the guide and emitted as
   * FAQPage markup. Google accepts that markup only while the questions are
   * visible, so these two always come from this one list.
   */
  faq?: FaqEntry[];
  /** Tabs this guide appears under, besides the one its category puts it in. */
  topics?: GuideTopic[];
  /** The pages the guide is based on. */
  sources?: GuideSource[];
  /** Where to confirm the current rule. Named in the caution that ends the guide. */
  confirmWith?: GuideOffice;
  /** Slugs of the guides to read next. */
  related?: string[];
  /** Shown under the headline in place of the cover photo, until play a placeholder only. */
  video?: GuideVideoEmbed;
  /**
   * Set only on guides from the Content Portal. `null` means the editor chose
   * no cover, so the page and the card show none (no stock photo, no empty
   * box). Bundled guides leave it out and keep their photo.
   */
  coverImage?: GuideCoverImage | null;
  /** The Bangla `seoTitle` and `seoDescription`, from the Content Portal. */
  seoTitleBn?: string;
  seoDescriptionBn?: string;
  riskNote?: GuideRiskNote;
  /** Where the guide came from. "api" is the Content Portal. */
  origin?: "api";
}

export interface PropertyGuideList {
  items: PropertyGuide[];
  total: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface FetchPropertyGuidesParams {
  category?: GuideCategory | "All";
  sourceType?: GuideSourceType;
  search?: string;
  limit?: number;
  page?: number;
}

