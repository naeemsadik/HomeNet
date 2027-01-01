import { useLocalSearchParams } from "expo-router";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { loadGuideBody, type LoadedGuideBody } from "@/content/lawGuides/load";
import { GuideDetailScreen } from "@/features/news/screens/GuideDetailScreen";
import { BuildSnapshot } from "@/lib/buildSnapshot";
import { oncePerBuild, setBuildSnapshot } from "@/lib/buildTimeApi";

/**
 * Each curated guide is exported as its own static page, with its own title,
 * canonical and text in the HTML. The title and description are set by
 * GuideDetailScreen from the guide itself.
 *
 * The article text is not in the main bundle (see content/lawGuides), so the
 * build loads it here and puts it in the page.
 */
export function generateStaticParams() {
  return oncePerBuild("guides", async () => {
    await Promise.all(
      CURATED_PROPERTY_GUIDES.map(async ({ slug }) => setBuildSnapshot(`/guides/${slug}`, await loadGuideBody(slug))),
    );
    return CURATED_PROPERTY_GUIDES.map(({ slug }) => ({ slug }));
  });
}

export default function GuideDetailRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const key = String(slug || "");
  return (
    <BuildSnapshot<LoadedGuideBody> key={key} render={(snapshot) => <GuideDetailScreen slug={key} snapshot={snapshot} />} />
  );
}
