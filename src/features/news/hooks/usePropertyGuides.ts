import { useQuery } from "@tanstack/react-query";
import {
  curatedGuideBySlug,
  fetchPropertyGuides,
  fetchPropertyGuideBySlug,
  seededGuideList,
  withGuideBody,
} from "../api/newsApi";
import type { LoadedGuideBody } from "@/content/lawGuides/load";
import type { FetchPropertyGuidesParams, PropertyGuide } from "../types/news";

/**
 * What the build put in a guide's page: a Content Portal guide whole, or the
 * article text of a bundled one. Server and browser render the same one, so
 * the page hydrates without a mismatch.
 */
export type GuideSnapshot = LoadedGuideBody | { apiGuide: PropertyGuide };

const isApiSnapshot = (snapshot: GuideSnapshot | undefined): snapshot is { apiGuide: PropertyGuide } =>
  Boolean(snapshot && "apiGuide" in snapshot && snapshot.apiGuide);

/**
 * Editorial content changes rarely; cache hard so the app stays fast.
 * Accepts either a numeric limit (for backwards compatibility with existing components)
 * or a full filter configuration.
 *
 * Seeded from the bundled guides for the same reason `usePropertyGuide` is:
 * a query function does not run during the static export, so the exported
 * HTML would otherwise carry the empty state and no link to a single guide.
 * The seed is marked stale, so the API replaces it once that endpoint ships.
 */
export function usePropertyGuides(options?: number | FetchPropertyGuidesParams, apiSeed?: PropertyGuide[]) {
  const params: FetchPropertyGuidesParams =
    typeof options === "number" ? { limit: options } : options || {};

  return useQuery({
    queryKey: ["guides", params],
    queryFn: () => fetchPropertyGuides(params),
    // The archive passes the guides the build exported, so its HTML and its first
    // render in the browser list the same cards.
    initialData: () => seededGuideList(params, apiSeed),
    initialDataUpdatedAt: 0,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000,    // 30 minutes
  });
}

/**
 * Fetches a single property guide by its slug for detail/reader views.
 *
 * A curated guide renders from its bundled copy straight away, so the exported
 * HTML (and so what a crawler first reads) carries the article itself rather
 * than a spinner. The copy is marked stale, so the API version replaces it.
 *
 * `snapshot` is the article text the build put in this page (see
 * app/guides/[slug].tsx). Without it, a guide shows its summary until the text
 * has loaded.
 */
export function usePropertyGuide(slug: string, snapshot?: GuideSnapshot) {
  const curated = curatedGuideBySlug(slug);
  const seed = isApiSnapshot(snapshot)
    ? snapshot.apiGuide
    : curated
      ? withGuideBody(curated, snapshot as LoadedGuideBody | undefined)
      : undefined;
  return useQuery({
    queryKey: ["guide", slug],
    queryFn: () => fetchPropertyGuideBySlug(slug),
    enabled: Boolean(slug),
    initialData: seed,
    // With the text already here there is nothing left to fetch.
    initialDataUpdatedAt: () => (snapshot ? Date.now() : 0),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000,    // 30 minutes
  });
}

