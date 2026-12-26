import { JsonLd } from "@/components/JsonLd";
import { browsePageSchema } from "@/lib/schema";
import { useState } from "react";
import { PageMeta } from "@/components/PageMeta";
import { useTranslation } from "@/i18n";
import type { BrowseSnapshot } from "@/lib/browseSnapshot";
import { BuildSnapshot } from "@/lib/buildSnapshot";
import { BrowseScreen } from "@/screens/BrowseScreen";

export default function RentRoute() {
  const { t } = useTranslation();
  const [isZero, setIsZero] = useState(false);
  return (
    <>
      <PageMeta
        title={t("seo.rent.title")}
        description={t("seo.rent.description")}
        robots={isZero ? "noindex, follow" : undefined}
      />
      <JsonLd nodes={browsePageSchema({ path: "/rent", name: "Property to Rent", description: t("seo.rent.description") })} />
      {/* title="Property to Rent in Dhaka | HomeNet BD" */}
      {/* The build fetches this page's listings with the area pages' (see areaStaticParams). */}
      <BuildSnapshot<BrowseSnapshot>
        render={(snapshot) => (
          <BrowseScreen initialResults={snapshot} mode="rent" onTotalChange={(total) => setIsZero(total === 0)} />
        )}
      />
    </>
  );
}
