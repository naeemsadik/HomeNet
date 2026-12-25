import { StyleSheet, Text, View } from "react-native";
import { ArrowRight } from "@/components/icons";
import { AppLink } from "@/components/ui";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, layout, radius } from "@/theme";
import type { PropertyGuide } from "../types/news";
import { getLocalizedGuideExcerpt, getLocalizedGuideTitle } from "../utils/guideTranslators";
import { buyerVideoGuides, sellerVideoGuides } from "../utils/guideVideo";
import { GuideVideoEmbed } from "./GuideVideoEmbed";

const AUDIENCES = {
  buyers: { pick: buyerVideoGuides, keys: "buyerGuides", testID: "buyer-video-guides" },
  sellers: { pick: sellerVideoGuides, keys: "sellerGuides", testID: "seller-video-guides" },
} as const;

/**
 * The guides with a video for one reader, on that reader's resources page.
 * Each shows its video and a short intro only: the article lives at
 * /guides/<slug>, the one address for it, so this page never competes with it
 * in search.
 */
export function ResourceVideoGuides({
  audience,
  guides = CURATED_PROPERTY_GUIDES,
}: {
  audience: keyof typeof AUDIENCES;
  guides?: PropertyGuide[];
}) {
  const { t, language } = useTranslation();
  const { isPhone, isTablet } = useResponsive();
  const { pick, keys, testID } = AUDIENCES[audience];
  const items = pick(guides);
  if (!items.length) return null;

  const bn = language === "bn";
  const stacked = isPhone || isTablet;

  return (
    <View style={styles.section} testID={testID}>
      <View style={styles.header}>
        <Text accessibilityRole="header" aria-level={2} style={[styles.heading, isPhone && styles.headingPhone, bn && styles.headingBn]}>
          {t(`${keys}.videosTitle`)}
        </Text>
        <Text style={[styles.subtitle, bn && styles.subtitleBn]}>{t(`${keys}.videosSubtitle`)}</Text>
      </View>

      {items.map((guide, index) => {
        const title = getLocalizedGuideTitle(guide, language);
        const intro = (
          <>
            <Text accessibilityRole="header" aria-level={3} style={[styles.title, bn && styles.titleBn, isPhone && styles.titlePhone, isPhone && bn && styles.titlePhoneBn]}>
              {title}
            </Text>
            <Text style={[styles.excerpt, bn && styles.excerptBn]}>{getLocalizedGuideExcerpt(guide, language)}</Text>
          </>
        );
        const embed = <GuideVideoEmbed title={title} video={guide.video} />;
        const cta = (
          <AppLink
            accessibilityLabel={t(`${keys}.videosCtaAria`, { title })}
            href={guide.href}
            style={[styles.cta, isPhone && styles.ctaPhone]}
          >
            <Text style={[styles.ctaText, bn && styles.ctaTextBn]}>{t(`${keys}.videosCta`)}</Text>
            <ArrowRight color={colorTokens.onBrand} size={17} strokeWidth={2.2} />
          </AppLink>
        );
        // On a phone the title comes first, so the play button has a context.
        return stacked ? (
          <View key={guide.id} style={[styles.itemStacked, index > 0 && styles.itemAfter]}>
            <View style={styles.introStacked}>{intro}</View>
            {embed}
            {cta}
          </View>
        ) : (
          <View key={guide.id} style={[styles.item, index > 0 && styles.itemAfter]}>
            <View style={guide.video.aspectRatio === "9:16" ? styles.videoTall : styles.videoWide}>{embed}</View>
            <View style={styles.copy}>
              {intro}
              {cta}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** The video guides for buyers, on /resources/buyer-guides. */
export const BuyerVideoGuides = ({ guides }: { guides?: PropertyGuide[] }) => <ResourceVideoGuides audience="buyers" guides={guides} />;

/** The video guides for landowners and sellers, on /resources/seller-guides. */
export const SellerVideoGuides = ({ guides }: { guides?: PropertyGuide[] }) => <ResourceVideoGuides audience="sellers" guides={guides} />;

const styles = StyleSheet.create({
  section: { marginBottom: 44, gap: 20 },
  header: { gap: 6 },
  heading: { color: colorTokens.ink, fontFamily: fonts.headingSemiBold, fontSize: 22, lineHeight: 28 },
  headingPhone: { fontSize: 18, lineHeight: 24 },
  headingBn: { lineHeight: 34 },
  subtitle: { color: colorTokens.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  subtitleBn: { lineHeight: 24 },
  item: { flexDirection: "row", alignItems: "center", gap: 40 },
  itemStacked: { gap: 16 },
  // A rule between guides, so each button reads as belonging to the video above it.
  itemAfter: { marginTop: 12, paddingTop: 32, borderTopWidth: 1, borderTopColor: colorTokens.border },
  introStacked: { gap: 8 },
  // The card's own padding leaves a tall player about 290 wide beside the text.
  videoTall: { width: 340 },
  videoWide: { width: 480 },
  copy: { flex: 1, minWidth: 0, gap: 14, alignItems: "flex-start" },
  title: { color: colorTokens.ink, fontFamily: fonts.headingBold, fontSize: 26, lineHeight: 34 },
  titlePhone: { fontSize: 20, lineHeight: 27 },
  titleBn: { lineHeight: 40 },
  titlePhoneBn: { lineHeight: 32 },
  excerpt: { maxWidth: 520, color: colorTokens.body, fontFamily: fonts.regular, fontSize: 16, lineHeight: 26 },
  excerptBn: { lineHeight: 29 },
  cta: {
    minHeight: layout.touchTarget,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
    borderRadius: radius.card,
    backgroundColor: colorTokens.brand,
  },
  ctaPhone: { alignSelf: "stretch" },
  ctaText: { color: colorTokens.onBrand, fontFamily: fonts.semiBold, fontSize: 15, lineHeight: 20 },
  ctaTextBn: { lineHeight: 25 },
});
