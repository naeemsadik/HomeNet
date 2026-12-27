import { memo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { FeaturePhotoCard } from "@/components/landing/FeaturePhotoCard";
import { HomeParkingLink } from "@/components/landing/HomeParkingLink";
import { PHOTO_FEATURE_CARDS } from "@/content/homeFeatureSections";
import { LIST_PROPERTY_PATH, startListing } from "@/lib/startListing";
import { AppLink } from "@/components/ui";
import { GuideLink } from "@/features/news/components/GuideLink";
import { useGuideImage } from "@/features/news/hooks/useGuideImage";
import { usePropertyGuides } from "@/features/news/hooks/usePropertyGuides";
import type { PropertyGuide } from "@/features/news/types/news";
import {
  getGuideCategoryLabel,
  getLocalizedGuideTitle,
} from "@/features/news/utils/guideTranslators";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, layout, radius } from "@/theme";

const NewsCard = memo(function NewsCard({ guide }: { guide: PropertyGuide }) {
  const { t, language } = useTranslation();
  const image = useGuideImage(guide);

  return (
    <GuideLink
      accessibilityLabel={getLocalizedGuideTitle(guide, language)}
      guide={guide}
      style={styles.newsCard}
    >
      <Image
        source={{ uri: image.uri }}
        style={styles.newsImage}
        contentFit="cover"
        onError={image.onError}
        accessibilityIgnoresInvertColors
      />
      <View style={styles.newsBody}>
        <Text style={styles.newsCategory}>{getGuideCategoryLabel(guide.category, t)}</Text>
        <Text numberOfLines={3} style={styles.newsTitle}>
          {getLocalizedGuideTitle(guide, language)}
        </Text>
      </View>
    </GuideLink>
  );
});

/** Latest guides and market updates: a short swipe row, with the full list one tap away. */
function NewsStrip() {
  const { t } = useTranslation();
  const { data } = usePropertyGuides(3);
  const guides = data?.items ?? [];
  if (guides.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("home.mobileCards.newsTitle")}</Text>
        <AppLink href="/guides" style={styles.sectionLinkTarget}>
          <Text style={styles.sectionLink}>{t("home.mobileCards.newsSeeAll")}</Text>
        </AppLink>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.newsRow}
      >
        {guides.map((guide) => (
          <NewsCard guide={guide} key={guide.id} />
        ))}
      </ScrollView>
    </View>
  );
}

/**
 * Everything the phone homepage shows below the search card: the same feature cards as the website,
 * and the guides strip. The cards come from PHOTO_FEATURE_CARDS, so the two cannot drift apart.
 */
export function MobileHomeSections() {
  return (
    <View style={styles.wrap}>
      {PHOTO_FEATURE_CARDS.map((item) => (
        <FeaturePhotoCard
          item={item}
          key={item.id}
          stacked
          // The sign-in prompt comes first, like every other "List your property" button.
          onOpen={item.href === LIST_PROPERTY_PATH ? startListing : undefined}
        />
      ))}
      <HomeParkingLink />
      <NewsStrip />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    gap: 16,
    marginTop: 4,
  },
  section: {
    marginTop: 8,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colorTokens.ink,
    flexShrink: 1,
  },
  sectionLink: {
    fontFamily: fonts.bold,
    fontSize: 14.5,
    color: colorTokens.brandText,
  },
  // A thumb-sized target around the text. The negative margin gives back the
  // extra height, so the header keeps its size and the title keeps its place.
  sectionLinkTarget: {
    minHeight: layout.touchTarget,
    justifyContent: "center",
    paddingLeft: 12,
    marginVertical: -12,
  },
  newsRow: {
    gap: 12,
    paddingRight: 4,
  },
  newsCard: {
    width: 248,
    backgroundColor: colorTokens.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.divider,
    overflow: "hidden",
  },
  newsImage: {
    width: "100%",
    height: 132,
    backgroundColor: colorTokens.surfaceSunken,
  },
  newsBody: {
    padding: 14,
    gap: 6,
  },
  newsCategory: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colorTokens.brandText,
  },
  newsTitle: {
    fontFamily: fonts.bold,
    fontSize: 15.5,
    lineHeight: 21,
    color: colorTokens.ink,
  },
});
