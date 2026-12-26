import { useState } from "react";
import { JsonLd } from "@/components/JsonLd";
import { PageMeta } from "@/components/PageMeta";
import { ListBillboardStrip } from "@/features/billboard/components/ListBillboardStrip";
import { useTranslation } from "@/i18n";
import { BILLBOARDS_ENABLED } from "@/lib/features";
import { browsePageSchema } from "@/lib/schema";
import { BrowseScreen } from "@/screens/BrowseScreen";
import { NotFoundScreen } from "@/screens/NotFoundScreen";

/** Billboards for rent (/billboards). Not found while the feature is off. */
export default function BillboardsRoute() {
  const { t } = useTranslation();
  const [total, setTotal] = useState<number | null>(null);
  if (!BILLBOARDS_ENABLED) return <NotFoundScreen />;
  return (
    <>
      <PageMeta
        title={t("billboard.meta.title")}
        description={t("billboard.meta.description")}
        robots={total === 0 ? "noindex, follow" : undefined}
      />
      <JsonLd nodes={browsePageSchema({ path: "/billboards", name: "Billboards for Rent", description: t("billboard.meta.description") })} />
      <BrowseScreen footer={total ? <ListBillboardStrip /> : null} mode="billboard" onTotalChange={setTotal} />
    </>
  );
}
