import { PageMeta } from "@/components/PageMeta";
import { GuidesArchiveScreen } from "@/features/news/screens/GuidesArchiveScreen";

export default function GuidesArchiveRoute() {
  return (
    <>
      <PageMeta
        title="Property Laws, Guides & News | HomeNet BD"
        description="Bangladesh property laws and guides in simple words: rent, buying, land records, tax and the new laws of 2026, in English and Bangla, with sources."
      />
      <GuidesArchiveScreen />
    </>
  );
}
