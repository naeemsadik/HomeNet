import { JsonLd } from "@/components/JsonLd";
import { browsePageSchema } from "@/lib/schema";
import { useState } from "react";
import { PageMeta } from "@/components/PageMeta";
import { useTranslation } from "@/i18n";
import type { BrowseSnapshot } from "@/lib/browseSnapshot";
import { BuildSnapshot } from "@/lib/buildSnapshot";
import { BrowseScreen } from "@/screens/BrowseScreen";

export default function BuyRoute() {
  const { t } = useTranslation();
  const [isZero, setIsZero] = useState(false);
  return (
    <>
      <PageMeta
        title={t("seo.buy.title")}
        description={t("seo.buy.description")}
        robots={isZero ? "noindex, follow" : undefined}
      />
      <JsonLd nodes={browsePageSchema({ path: "/buy", name: "Property for Sale", description: t("seo.buy.description") })} />
      {/* title="Property for Sale in Dhaka | HomeNet BD" */}
      {/* The build fetches this page's listings with the area pages' (see areaStaticParams). */}
      <BuildSnapshot<BrowseSnapshot>
        render={(snapshot) => (
          <BrowseScreen initialResults={snapshot} mode="buy" onTotalChange={(total) => setIsZero(total === 0)} />
        )}
      />
    </>
  );
}
