import { BuildApiError, buildTimeGet, BUILD_API_URL } from "@/lib/buildTimeApi";
import type { ApiResponse } from "@/types/api";
import type { ContentPage, PublicGuide } from "@/features/content/types/content";
import type { PropertyGuide } from "../types/news";
import { guideFromContent } from "../utils/contentGuide";

/**
 * The Content Portal's published guides, for the web build.
 *
 * `GET /v1/guides/export` allows 10 requests a minute, so it is always read
 * 50 at a time, page by page up to `total_pages`. `buildTimeGet` waits out a
 * 429's Retry-After and retries a 5xx.
 *
 * Only one failure is expected: production has no such route until the API's
 * content release reaches it, and answers 404. Then the site builds with its
 * bundled guides. Any other failure stops the build. Going on would deploy a
 * site where every published guide is a 404 and gone from the sitemap, while
 * stopping leaves the last good deploy live.
 *
 * GUIDES_EXPORT_OPTIONAL=1 builds without them on purpose: an offline machine,
 * or an urgent deploy while the API is down.
 */
export const EXPORT_PAGE_SIZE = 50;
/** 20 pages is 1,000 guides: far past today, and a stop if `total_pages` is ever wrong. */
const MAX_PAGES = 20;

type Get = <T>(path: string) => Promise<T>;
type Log = (message: string) => void;

export interface GuideExport {
  guides: PropertyGuide[];
  /** Why there are none, when the export could not be read. */
  skipped?: string;
}

export async function fetchGuideExport(get: Get = buildTimeGet, log: Log = (m) => console.log(m)): Promise<GuideExport> {
  const guides: PropertyGuide[] = [];
  try {
    for (let page = 1, last = 1; page <= last && page <= MAX_PAGES; page += 1) {
      const body = await get<ApiResponse<ContentPage<PublicGuide>>>(`/v1/guides/export?limit=${EXPORT_PAGE_SIZE}&page=${page}`);
      const data = body?.data;
      if (!data || !Array.isArray(data.items)) throw new Error("the response has no items");
      last = Math.max(1, Number(data.total_pages) || 1);
      for (const item of data.items) {
        const guide = guideFromContent(item);
        if (guide) guides.push(guide);
      }
    }
  } catch (error) {
    const skipped = `${(error as Error).message || error}`;
    const routeMissing = error instanceof BuildApiError && error.status === 404 && guides.length === 0;
    if (!routeMissing && process.env.GUIDES_EXPORT_OPTIONAL !== "1") {
      throw new Error(
        `guides: the Content Portal export failed (${skipped}) from ${BUILD_API_URL}. ` +
          "The build stops here so the published guides do not vanish from the site. " +
          "Run it again, or set GUIDES_EXPORT_OPTIONAL=1 to build without them.",
      );
    }
    log(`guides: Content Portal export skipped (${skipped}) from ${BUILD_API_URL}; building with the bundled guides only.`);
    return { guides: [], skipped };
  }
  log(`guides: ${guides.length} published guide${guides.length === 1 ? "" : "s"} from the Content Portal.`);
  return { guides };
}

/** A guide card's fields only: the archive's snapshot does not need every article's text. */
export function guideCard(guide: PropertyGuide): PropertyGuide {
  const { contentMarkdown: _en, contentMarkdownBn: _bn, riskNote: _note, ...card } = guide;
  return card;
}
