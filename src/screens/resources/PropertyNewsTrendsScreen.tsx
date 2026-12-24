import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { AppChrome } from "@/components/AppChrome";
import { useResponsive } from "@/hooks/useResponsive";
import { AppLink } from "@/components/ui";
import { GuideLink } from "@/features/news/components/GuideLink";
import { usePropertyGuides } from "@/features/news/hooks/usePropertyGuides";
import { getLocalizedGuideExcerpt, getLocalizedGuideTitle } from "@/features/news/utils/guideTranslators";
import { guidesInTab } from "@/features/news/utils/guideTabs";
import { useTranslation, type TranslationKey } from "@/i18n";
import { getAreaPriceIndex } from "@/features/valuation/utils/areaPriceIndex";
import { formatCollected } from "@/features/valuation/utils/confidenceText";
import { colorTokens, fonts, webPointer } from "@/theme";
import { ResourceHero, ResourceNote, ResourcePage, ResourceSection, resourceCard } from "./ResourceKit";

const LINKS: { href: string; title: TranslationKey; body: TranslationKey }[] = [
  { href: "/resources/property-price-index", title: "propertyNewsTrends.linkIndexTitle", body: "propertyNewsTrends.linkIndexBody" },
  { href: "/resources/property-valuation-guide", title: "propertyNewsTrends.linkGuideTitle", body: "propertyNewsTrends.linkGuideBody" },
  { href: "/resources/stamp-duty-tax-guide", title: "propertyNewsTrends.linkDutyTitle", body: "propertyNewsTrends.linkDutyBody" },
];

/**
 * New laws and rule changes, from the same guides as the homepage's news tab,
 * then our own price data. There is no news desk: it does not invent articles
 * or market figures, and every law update names its sources.
 */
export function PropertyNewsTrendsScreen() {
  const { t, language } = useTranslation();
  const router = useRouter();
  const { isPhone } = useResponsive();
  const index = useMemo(() => getAreaPriceIndex(), []);
  const { data } = usePropertyGuides({ limit: 200 });
  const laws = guidesInTab(data?.items ?? [], "news");

  return (
    <AppChrome>
      <ResourcePage>
        <ResourceHero
          title={t("propertyNewsTrends.headline")}
          intro={t("propertyNewsTrends.subheading")}
        />

        <ResourceSection title={t("propertyNewsTrends.lawsTitle")} subtitle={t("propertyNewsTrends.lawsBody")}>
          <View style={[styles.links, isPhone && styles.linksPhone]}>
            {laws.map((guide) => (
              <GuideLink
                key={guide.id}
                accessibilityLabel={getLocalizedGuideTitle(guide, language)}
                guide={guide}
                hoverStyle={styles.pressed}
                style={isPhone ? [styles.link, styles.linkPhone] : styles.link}
              >
                <Text style={styles.linkTitle}>{getLocalizedGuideTitle(guide, language)}</Text>
                <Text style={styles.linkBody}>{getLocalizedGuideExcerpt(guide, language)}</Text>
              </GuideLink>
            ))}
          </View>
          <AppLink href="/guides" style={styles.all}>
            <Text style={styles.allText}>{t("propertyNewsTrends.lawsAll")}</Text>
          </AppLink>
        </ResourceSection>

        <ResourceSection
          title={t("propertyNewsTrends.dataTitle")}
          subtitle={t("propertyNewsTrends.dataBody", {
            count: index.listingsKept,
            sites: index.siteCount,
            date: formatCollected(index.asOf, language),
          })}
        >
          <View style={[styles.links, isPhone && styles.linksPhone]}>
            {LINKS.map((link) => (
              <Pressable
                key={link.href}
                accessibilityRole="link"
                accessibilityLabel={t(link.title)}
                onPress={() => router.push(link.href as never)}
                style={({ pressed }) => [styles.link, isPhone && styles.linkPhone, webPointer, pressed && styles.pressed]}
              >
                <Text style={styles.linkTitle}>{t(link.title)}</Text>
                <Text style={styles.linkBody}>{t(link.body)}</Text>
              </Pressable>
            ))}
          </View>
        </ResourceSection>

        <ResourceNote title={t("propertyNewsTrends.noteTitle")} body={t("propertyNewsTrends.noteBody")} />
      </ResourcePage>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  linksPhone: { flexDirection: "column" },
  link: { ...resourceCard, flexBasis: "30%", flexGrow: 1 },
  linkPhone: { flexBasis: "auto" },
  all: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", marginTop: 8 },
  allText: { fontFamily: fonts.semiBold, fontSize: 15, color: colorTokens.brandText },
  pressed: { backgroundColor: colorTokens.surfaceSunken },
  linkTitle: { fontFamily: fonts.semiBold, fontSize: 16, color: colorTokens.ink },
  linkBody: { marginTop: 6, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colorTokens.muted },
});
