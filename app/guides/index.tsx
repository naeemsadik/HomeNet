import { PageMeta } from "@/components/PageMeta";
import { GuidesArchiveScreen } from "@/features/news/screens/GuidesArchiveScreen";
import type { PropertyGuide } from "@/features/news/types/news";
import type { HubArea } from "@/lib/browseHub";
import { BuildSnapshot } from "@/lib/buildSnapshot";

/**
 * The archive's HTML lists the Content Portal's guides next to the bundled
 * ones. Expo runs generateStaticParams for dynamic routes only, so the card
 * list is put here by app/guides/[slug].tsx, which reads the export anyway;
 * the browser hydrates from the same list. The area links come from
 * AreaLandingScreen. Each adds its own part (addToBuildSnapshot).
 */
export default function GuidesArchiveRoute() {
  return (
    <>
      <PageMeta
        title="Property Laws, Guides & News - HomeNet BD"
        description="Bangladesh property laws and guides in simple words: rent, buying, land records, tax and the new laws of 2026, in English and Bangla, with sources."
      />
      <BuildSnapshot<{ apiGuides?: PropertyGuide[]; areas?: HubArea[] }>
        render={(snapshot) => <GuidesArchiveScreen apiGuides={snapshot?.apiGuides} areas={snapshot?.areas} />}
      />
    </>
  );
}
