import { useLocalSearchParams } from "expo-router";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { loadGuideBody } from "@/content/lawGuides/load";
import { fetchGuideExport, guideCard } from "@/features/news/api/guideExport";
import type { GuideSnapshot } from "@/features/news/hooks/usePropertyGuides";
import { GuideDetailScreen } from "@/features/news/screens/GuideDetailScreen";
import { BuildSnapshot } from "@/lib/buildSnapshot";
import { addToBuildSnapshot, oncePerBuild, setBuildSnapshot } from "@/lib/buildTimeApi";

/**
 * Each guide is exported as its own static page, with its own title, canonical
 * and text in the HTML. The title and description are set by
 * GuideDetailScreen from the guide itself.
 *
 * Two sources: the bundled guides (whose article text is not in the main
 * bundle, see content/lawGuides, so the build loads it here) and the Content
 * Portal's published guides from `/v1/guides/export`. On a shared slug the
 * Portal's copy wins. When the API has no export route yet, the build goes on
 * with the bundled guides and says so in its log (see guideExport).
 */
export function generateStaticParams() {
  return oncePerBuild("guides", async () => {
    const { guides: fromApi } = await oncePerBuild("guides-export", () => fetchGuideExport());
    const apiSlugs = new Set(fromApi.map((guide) => guide.slug));
    // The archive (app/guides/index.tsx) has no generateStaticParams of its own to do this.
    if (fromApi.length) addToBuildSnapshot("/guides", { apiGuides: fromApi.map(guideCard) });
    for (const guide of fromApi) setBuildSnapshot(`/guides/${guide.slug}`, { apiGuide: guide } satisfies GuideSnapshot);
    const bundled = CURATED_PROPERTY_GUIDES.filter(({ slug }) => !apiSlugs.has(slug));
    await Promise.all(bundled.map(async ({ slug }) => setBuildSnapshot(`/guides/${slug}`, await loadGuideBody(slug))));
    return [...fromApi.map(({ slug }) => ({ slug })), ...bundled.map(({ slug }) => ({ slug }))];
  });
}

export default function GuideDetailRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const key = String(slug || "");
  return (
    <BuildSnapshot<GuideSnapshot> key={key} render={(snapshot) => <GuideDetailScreen slug={key} snapshot={snapshot} />} />
  );
}
