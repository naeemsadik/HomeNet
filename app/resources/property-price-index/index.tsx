import { JsonLd } from "@/components/JsonLd";
import { PageMeta } from "@/components/PageMeta";
import { useTranslation } from "@/i18n";
import { breadcrumbSchema, datasetSchema, organizationSchema } from "@/lib/schema";
import { SITE_URL } from "@/lib/seo";
import { PropertyPriceIndexScreen } from "@/screens/resources/PropertyPriceIndexScreen";

export default function PropertyPriceIndexRoute() {
  const { t } = useTranslation();

  const canonicalUrl = `${SITE_URL}/resources/property-price-index`;

  const crumbs = [
    { name: "Home", url: `${SITE_URL}/` },
    { name: "Resources", url: canonicalUrl },
    { name: "Property Price Index", url: canonicalUrl },
  ];

  const datasetNode = datasetSchema({
    url: canonicalUrl,
    name: t("propertyPriceIndex.headline"),
    description: t("propertyPriceIndex.metaDescription"),
  });

  return (
    <>
      <PageMeta
        canonicalPath="/resources/property-price-index"
        description={t("propertyPriceIndex.metaDescription")}
        title={t("propertyPriceIndex.metaTitle")}
      />
      <JsonLd
        nodes={[
          organizationSchema(),
          breadcrumbSchema(crumbs),
          datasetNode,
        ]}
      />
      <PropertyPriceIndexScreen />
    </>
  );
}

