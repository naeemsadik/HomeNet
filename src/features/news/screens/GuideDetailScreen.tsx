import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, ExternalLink, Layers, Share2, ShieldCheck, User } from "@/components/icons";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { openExternalUrl } from "@/lib/safeUrl";
import { shareLink } from "@/lib/share";
import { AppChrome } from "@/components/AppChrome";
import { JsonLd } from "@/components/JsonLd";
import { PageMeta } from "@/components/PageMeta";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import { articleSchema, breadcrumbSchema, faqPageSchema, guideCrumbs } from "@/lib/schema";
import { SITE_URL } from "@/lib/seo";
import { colors, fonts, radius, shadow, webPointer } from "@/theme";
import { FaqSection } from "@/components/FaqSection";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { usePropertyGuide, usePropertyGuides } from "../hooks/usePropertyGuides";
import type { PropertyGuide } from "../types/news";
import { GUIDE_FALLBACK_IMAGE, resolveGuideImage } from "../utils/guideImageStrategy";
import {
  formatGuideDate,
  formatReadTime,
  getGuideCategoryLabel,
  getLocalizedGuideContent,
  getLocalizedGuideExcerpt,
  getLocalizedGuideTags,
  getLocalizedGuideTitle,
} from "../utils/guideTranslators";

interface GuideDetailScreenProps {
  slug: string;
}

/** Related guide mini card for editorial sidebar */
const RelatedGuideMiniItem = memo(function RelatedGuideMiniItem({
  guide,
}: {
  guide: PropertyGuide;
}) {
  const { t, language } = useTranslation();
  const isRss = guide.sourceType === "rss";
  const title = getLocalizedGuideTitle(guide, language);
  const categoryLabel = getGuideCategoryLabel(guide.category, t);
  const readTimeLabel = formatReadTime(guide.readTime, t, language);

  const resolvedUrl = useMemo(
    () => guide.imageUrl || resolveGuideImage(guide),
    [guide.imageUrl, guide.id, guide.slug, guide.category, guide.title, guide.sourceType],
  );
  const [imgUri, setImgUri] = useState(resolvedUrl);

  useEffect(() => {
    setImgUri(resolvedUrl);
  }, [resolvedUrl]);

  const handlePress = useCallback(() => {
    if (isRss && (guide.sourceUrl || guide.href)) {
      // Same scheme check as every other external guide link (BUG-05).
      openExternalUrl(guide.sourceUrl || guide.href);
      return;
    }
    router.push(guide.href as never);
  }, [isRss, guide.sourceUrl, guide.href]);

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="link"
      accessibilityLabel={title}
      style={({ hovered, pressed }: any) => [
        styles.relatedItem,
        hovered && styles.relatedItemHovered,
        pressed && { opacity: 0.85 },
        webPointer,
      ]}
    >
      <View style={styles.relatedThumb}>
        <Image
          source={{ uri: imgUri }}
          style={styles.relatedThumbImg}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onError={() => setImgUri(GUIDE_FALLBACK_IMAGE)}
        />
      </View>
      <View style={styles.relatedContent}>
        <View style={styles.relatedMetaRow}>
          <Text style={styles.relatedCategory}>{categoryLabel}</Text>
          <Text style={styles.relatedDot}>•</Text>
          <Text style={styles.relatedReadTime}>{readTimeLabel}</Text>
        </View>
        <Text numberOfLines={2} style={styles.relatedTitle}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
});

export function GuideDetailScreen({ slug }: GuideDetailScreenProps) {
  const { t, language } = useTranslation();
  const { isPhone, isWide, width } = useResponsive();
  const isMobile = isPhone || width < 900;

  const { data: guide, isLoading, isError } = usePropertyGuide(slug);
  const { data: allGuidesData } = usePropertyGuides({ limit: 6 });

  const isRss = guide?.sourceType === "rss";
  const guideTitle = getLocalizedGuideTitle(guide, language);
  const guideExcerpt = getLocalizedGuideExcerpt(guide, language);
  const guideContent = getLocalizedGuideContent(guide, language);
  const guideTags = getLocalizedGuideTags(guide, language);
  const categoryLabel = getGuideCategoryLabel(guide?.category, t);
  const readTimeLabel = formatReadTime(guide?.readTime, t, language);

  // Resolve cover image with fallback state handling
  const resolvedCoverUrl = useMemo(
    () => guide?.imageUrl || resolveGuideImage(guide),
    [guide],
  );
  const [coverUri, setCoverUri] = useState(resolvedCoverUrl);

  useEffect(() => {
    setCoverUri(resolvedCoverUrl);
  }, [resolvedCoverUrl]);

  const handleCoverError = useCallback(() => {
    if (coverUri !== GUIDE_FALLBACK_IMAGE) {
      setCoverUri(GUIDE_FALLBACK_IMAGE);
    }
  }, [coverUri]);

  // Filter out the active article from related items
  const relatedGuides = useMemo(() => {
    const items = allGuidesData?.items ?? [];
    return items.filter((item) => item.slug !== slug && item.id !== guide?.id).slice(0, 3);
  }, [allGuidesData, slug, guide?.id]);

  const handleExternalRead = () => {
    openExternalUrl(guide?.sourceUrl || guide?.href);
  };

  const handleShare = () => {
    if (!guide) return;
    void shareLink({ title: guideTitle });
  };

  return (
    <AppChrome active="home" fluid>
      {/* Each guide is its own search result, so it carries its own title. A
          slug with no guide is a soft 404 and stays out of the index. */}
      <PageMeta
        title={
          guide && guideTitle
            ? `${guide.seoTitle ?? guideTitle} | HomeNet BD`
            : "Property Guide | HomeNet BD"
        }
        // The short search description is English; a Bengali reader keeps the Bengali excerpt.
        description={(guide?.seoDescription && guideExcerpt === guide.excerpt ? guide.seoDescription : guideExcerpt) || "Property advice, land verification procedures and Dhaka market updates."}
        noindex={!isLoading && (isError || !guide) ? true : undefined}
      />
      {guide && !isRss ? (
        <JsonLd
          nodes={[
            articleSchema(guide),
            breadcrumbSchema(guideCrumbs(guide)),
            // Undefined when the guide carries no FAQ, which <JsonLd> drops.
            faqPageSchema(guide.faq ?? [], `${SITE_URL}${guide.href}`),
          ]}
        />
      ) : null}
      <View
        style={[
          styles.container,
          isWide && styles.containerWide,
          isMobile && styles.containerPhone,
        ]}
      >
        {/* Navigation Breadcrumb */}
        <View style={styles.topNavRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("guides.detail.backToGuidesAria")}
            onPress={() => router.push("/guides" as never)}
            style={({ hovered }: any) => [
              styles.backBtn,
              hovered && { opacity: 0.7 },
              webPointer,
            ]}
          >
            <ArrowLeft color={colors.greenOnLight} size={16} />
            <Text style={styles.backBtnText}>{t("guides.detail.allGuidesNav")}</Text>
          </Pressable>

          {Platform.OS === "web" && (
            <Pressable
              onPress={handleShare}
              style={({ hovered }: any) => [
                styles.shareBtn,
                hovered && { opacity: 0.7 },
                webPointer,
              ]}
              accessibilityLabel={t("guides.detail.shareAria")}
            >
              <Share2 color={colors.muted} size={15} />
              <Text style={styles.shareBtnText}>{t("guides.detail.share")}</Text>
            </Pressable>
          )}
        </View>

        {/* Loading State */}
        {isLoading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator color={colors.green} size="large" />
            <Text style={styles.stateText}>{t("guides.detail.loading")}</Text>
          </View>
        ) : isError || !guide ? (
          <View style={styles.notFoundPanel}>
            <BookOpen color={colors.muted} size={32} />
            <Text style={styles.notFoundTitle}>{t("guides.detail.notFoundTitle")}</Text>
            <Text style={styles.notFoundCopy}>
              {t("guides.detail.notFoundCopy")}
            </Text>
            <Pressable
              onPress={() => router.push("/guides" as never)}
              style={[styles.primaryActionBtn, webPointer]}
            >
              <Text style={styles.primaryActionBtnText}>{t("guides.detail.browseAll")}</Text>
            </Pressable>
          </View>
        ) : (
          /* ============================================================
             RESPONSIVE 2-COLUMN EDITORIAL CANVAS (FULL WIDTH)
             Mobile: Fluid 100% single-column vertical stack
             Desktop (>= 900px): Wide article canvas (~72%) + Sticky Sidebar (380px)
          ============================================================ */
          <View
            style={[
              styles.layoutGrid,
              isMobile && styles.layoutGridMobile,
            ]}
          >
            {/* Main Article Column */}
            <View style={styles.mainColumn}>
              {isRss ? (
                /* ------------------------------------------------------------
                   EXTERNAL RSS ARTICLE VIEW
                   Displays verified excerpt, metadata, publisher disclaimer,
                   and prominent outbound link.
                ------------------------------------------------------------ */
                <View style={[styles.articleCard, isMobile && styles.articleCardMobile]}>
                  {/* Publisher Syndication Banner */}
                  <View style={styles.syndicationBanner}>
                    <View style={styles.syndicationLeft}>
                      <View style={styles.syndicationPill}>
                        <Text style={styles.syndicationPillText}>
                          {t("guides.detail.externalNewsBadge")}
                        </Text>
                      </View>
                      <Text style={styles.syndicationNotice}>
                        {t("guides.detail.syndicatedFrom", {
                          source: guide.sourceName || t("guides.detail.source"),
                        })}
                      </Text>
                    </View>
                    <Text style={styles.categoryBadge}>{categoryLabel}</Text>
                  </View>

                  {/* Title & Metadata */}
                  <Text accessibilityRole="header" aria-level={1} style={[styles.articleTitle, isMobile && styles.articleTitlePhone]}>
                    {guideTitle}
                  </Text>

                  <View style={styles.metaRow}>
                    {guide.publishedAt ? (
                      <View style={styles.metaItem}>
                        <Calendar color={colors.muted} size={14} />
                        <Text style={styles.metaItemText}>
                          {formatGuideDate(guide.publishedAt, language)}
                        </Text>
                      </View>
                    ) : null}
                    <View style={styles.metaItem}>
                      <Clock color={colors.muted} size={14} />
                      <Text style={styles.metaItemText}>{readTimeLabel}</Text>
                    </View>
                  </View>

                  {/* Contextual Cover Image Banner */}
                  <View
                    style={[
                      styles.coverBannerWrap,
                      isMobile && styles.coverBannerWrapMobile,
                    ]}
                  >
                    <Image
                      source={{ uri: coverUri }}
                      style={styles.coverBannerImage}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      transition={200}
                      onError={handleCoverError}
                    />
                  </View>

                  <View style={styles.divider} />

                  {/* Summary / Excerpt */}
                  <View style={styles.rssExcerptBox}>
                    <Text style={styles.rssExcerptHeading}>{t("guides.detail.reportSummary")}</Text>
                    <Text style={styles.rssExcerptCopy}>{guideExcerpt}</Text>
                  </View>

                  {/* Outbound Link CTA */}
                  <View style={styles.externalCtaBox}>
                    <Text style={styles.externalCtaNotice}>
                      {t("guides.detail.outboundNotice")}
                    </Text>
                    <Pressable
                      accessibilityRole="link"
                      accessibilityLabel={t("guides.detail.readFullOnAria", {
                        source: guide.sourceName || t("guides.detail.source"),
                      })}
                      onPress={handleExternalRead}
                      style={({ pressed, hovered }: any) => [
                        styles.readExternalBtn,
                        hovered && styles.readExternalBtnHovered,
                        pressed && { opacity: 0.9 },
                        webPointer,
                      ]}
                    >
                      <Text style={styles.readExternalBtnText}>
                        {t("guides.detail.readFullOn", {
                          source: guide.sourceName || t("guides.detail.source"),
                        })}
                      </Text>
                      <ExternalLink color={colors.white} size={16} strokeWidth={2.2} />
                    </Pressable>
                  </View>

                  {/* Verified Property Search CTA */}
                  <View style={styles.verifiedCtaBanner}>
                    <View style={styles.verifiedCtaCopy}>
                      <Text style={styles.verifiedCtaTitle}>
                        {t("guides.detail.verifiedCtaTitle")}
                      </Text>
                      <Text style={styles.verifiedCtaSub}>
                        {t("guides.detail.verifiedCtaSub")}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => router.push("/buy" as never)}
                      style={({ hovered }: any) => [
                        styles.verifiedCtaBtn,
                        hovered && { opacity: 0.9 },
                        webPointer,
                      ]}
                    >
                      <Text style={styles.verifiedCtaBtnText}>{t("guides.detail.browseProperties")}</Text>
                      <ArrowRight color={colors.ink} size={15} />
                    </Pressable>
                  </View>
                </View>
              ) : (
                /* ------------------------------------------------------------
                   HOMENET IN-HOUSE GUIDE VIEW
                   Full markdown article reader, author metadata, and local CTAs.
                ------------------------------------------------------------ */
                <View style={[styles.articleCard, isMobile && styles.articleCardMobile]}>
                  {/* Header Metadata */}
                  <View style={styles.guideMetaTop}>
                    <View style={styles.homeNetBadge}>
                      <ShieldCheck color={colors.greenOnLight} size={13} />
                      <Text style={styles.homeNetBadgeText}>{t("guides.detail.homeNetGuideBadge")}</Text>
                    </View>
                    <View style={styles.categoryPill}>
                      <Text style={styles.categoryText}>{categoryLabel}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Clock color={colors.muted} size={14} />
                      <Text style={styles.metaItemText}>{readTimeLabel}</Text>
                    </View>
                    {guide.publishedAt ? (
                      <View style={styles.metaItem}>
                        <Calendar color={colors.muted} size={14} />
                        <Text style={styles.metaItemText}>
                          {formatGuideDate(guide.publishedAt, language)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Article Title */}
                  <Text accessibilityRole="header" aria-level={1} style={[styles.articleTitle, isMobile && styles.articleTitlePhone]}>
                    {guideTitle}
                  </Text>

                  {/* Author Attribution Card */}
                  {guide.author ? (
                    <View style={styles.authorCard}>
                      <View style={styles.authorAvatar}>
                        <User color={colors.greenOnLight} size={20} />
                      </View>
                      <View style={styles.authorCopy}>
                        <Text style={styles.authorName}>{guide.author.name}</Text>
                        {guide.author.role ? (
                          <Text style={styles.authorRole}>{guide.author.role}</Text>
                        ) : null}
                      </View>
                    </View>
                  ) : null}

                  {/* Contextual Cover Image Banner */}
                  <View
                    style={[
                      styles.coverBannerWrap,
                      isMobile && styles.coverBannerWrapMobile,
                    ]}
                  >
                    <Image
                      source={{ uri: coverUri }}
                      style={styles.coverBannerImage}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      transition={200}
                      onError={handleCoverError}
                    />
                  </View>

                  <View style={styles.divider} />

                  {/* Markdown Body Content */}
                  <View style={styles.markdownWrapper}>
                    <MarkdownRenderer
                      content={guideContent}
                    />
                  </View>

                  {/* The questions behind the FAQPage markup above. Both come
                      from guide.faq, so the two cannot drift apart. */}
                  {!isRss && guide.faq?.length ? (
                    <View style={styles.markdownWrapper}>
                      <FaqSection entries={guide.faq} title={t("faq.guideHeading")} />
                    </View>
                  ) : null}

                  {/* Tags Footer */}
                  {guideTags && guideTags.length > 0 ? (
                    <View style={styles.tagWrap}>
                      <Text style={styles.tagWrapLabel}>{t("guides.detail.tags")}</Text>
                      {guideTags.map((tag) => (
                        <View key={tag} style={styles.tagPill}>
                          <Text style={styles.tagPillText}>#{tag}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}

                  {/* HomeNet Market Action CTA Banner */}
                  <View style={styles.verifiedCtaBanner}>
                    <View style={styles.verifiedCtaCopy}>
                      <Text style={styles.verifiedCtaTitle}>
                        {t("guides.detail.exploreTitle")}
                      </Text>
                      <Text style={styles.verifiedCtaSub}>
                        {t("guides.detail.exploreSub")}
                      </Text>
                    </View>
                    <View style={styles.ctaButtonGroup}>
                      <Pressable
                        onPress={() => router.push("/buy" as never)}
                        style={({ hovered }: any) => [
                          styles.verifiedCtaBtn,
                          hovered && { opacity: 0.9 },
                          webPointer,
                        ]}
                      >
                        <Text style={styles.verifiedCtaBtnText}>{t("guides.detail.browseProperties")}</Text>
                        <ArrowRight color={colors.ink} size={15} />
                      </Pressable>
                      <Pressable
                        onPress={() => router.push("/property/create" as never)}
                        style={({ hovered }: any) => [
                          styles.secondaryCtaBtn,
                          hovered && { opacity: 0.9 },
                          webPointer,
                        ]}
                      >
                        <Text style={styles.secondaryCtaBtnText}>{t("guides.detail.listPropertyFree")}</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* Sidebar Column (Desktop sticky or Mobile bottom stack) */}
            <View
              style={[
                styles.sidebarColumn,
                isMobile && styles.sidebarColumnMobile,
              ]}
            >
              {/* Overview & Quick Facts Card */}
              <View style={styles.sidebarCard}>
                <View style={styles.sidebarCardHeader}>
                  <Layers color={colors.greenOnLight} size={18} />
                  <Text style={styles.sidebarCardTitle}>{t("guides.detail.overviewTitle")}</Text>
                </View>
                <View style={styles.factList}>
                  <View style={styles.factRow}>
                    <Text style={styles.factLabel}>{t("guides.detail.category")}</Text>
                    <Text style={styles.factValue}>{categoryLabel}</Text>
                  </View>
                  <View style={styles.factRow}>
                    <Text style={styles.factLabel}>{t("guides.detail.readingTime")}</Text>
                    <Text style={styles.factValue}>{readTimeLabel}</Text>
                  </View>
                  {guide.publishedAt ? (
                    <View style={styles.factRow}>
                      <Text style={styles.factLabel}>{t("guides.detail.published")}</Text>
                      <Text style={styles.factValue}>
                        {formatGuideDate(guide.publishedAt, language)}
                      </Text>
                    </View>
                  ) : null}
                  {guide.updatedAt ? (
                    <View style={styles.factRow}>
                      <Text style={styles.factLabel}>{t("guides.detail.lastReviewed")}</Text>
                      <Text style={styles.factValue}>
                        {formatGuideDate(guide.updatedAt, language)}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.factRow}>
                    <Text style={styles.factLabel}>{t("guides.detail.source")}</Text>
                    <Text style={styles.factValue}>
                      {isRss ? guide.sourceName || t("guides.detail.externalNews") : t("guides.detail.homeNetResearch")}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Related Guides Card */}
              {relatedGuides.length > 0 ? (
                <View style={styles.sidebarCard}>
                  <View style={styles.sidebarCardHeader}>
                    <BookOpen color={colors.greenOnLight} size={18} />
                    <Text style={styles.sidebarCardTitle}>{t("guides.detail.relatedInsights")}</Text>
                  </View>
                  <View style={styles.relatedList}>
                    {relatedGuides.map((relGuide) => (
                      <RelatedGuideMiniItem key={relGuide.id} guide={relGuide} />
                    ))}
                  </View>
                </View>
              ) : null}

              {/* Quick Action Finder Card */}
              <View style={styles.sidebarActionCard}>
                <View style={styles.actionIconBox}>
                  <BookOpen color="#FFFFFF" size={20} />
                </View>
                <Text style={styles.actionCardTitle}>{t("guides.detail.guidanceTitle")}</Text>
                <Text style={styles.actionCardCopy}>
                  {t("guides.detail.guidanceCopy")}
                </Text>
                <Pressable
                  onPress={() => router.push("/buy" as never)}
                  style={({ hovered }: any) => [
                    styles.actionBtn,
                    hovered && { opacity: 0.9 },
                    webPointer,
                  ]}
                >
                  <Text style={styles.actionBtnText}>{t("guides.detail.exploreListings")}</Text>
                  <ArrowRight color={colors.ink} size={14} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </View>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: "100%",
    alignSelf: "stretch",
    paddingHorizontal: 36,
    paddingTop: 24,
    paddingBottom: 80,
  },
  containerWide: {
    paddingHorizontal: 48,
  },
  containerPhone: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 48,
  },
  topNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    width: "100%",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
  },
  backBtnText: {
    color: colors.greenOnLight,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  shareBtnText: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 12.5,
  },

  /* Responsive 2-Column Grid */
  layoutGrid: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 36,
    width: "100%",
  },
  layoutGridMobile: {
    flexDirection: "column",
    gap: 24,
  },
  mainColumn: {
    flex: 1,
    minWidth: 0,
    width: "100%",
  },
  sidebarColumn: {
    width: 380,
    gap: 24,
    ...(Platform.OS === "web"
      ? {
          position: "sticky" as any,
          top: 96,
        }
      : {}),
  },
  sidebarColumnMobile: {
    width: "100%",
    position: "relative" as any,
    top: 0,
  },

  /* Article Wrapper */
  articleCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 40,
    width: "100%",
    ...shadow,
  },
  articleCardMobile: {
    padding: 18,
    borderRadius: radius.md,
  },
  guideMetaTop: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  homeNetBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.greenLight,
  },
  homeNetBadgeText: {
    color: colors.greenOnLight,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  categoryPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.soft,
  },
  categoryText: {
    color: colors.muted,
    fontFamily: fonts.semiBold,
    fontSize: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginVertical: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaItemText: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  articleTitle: {
    color: colors.ink,
    fontFamily: fonts.headingExtraBold,
    fontSize: 34,
    lineHeight: 44,
    letterSpacing: -0.6,
    marginBottom: 14,
  },
  articleTitlePhone: {
    fontSize: 23,
    lineHeight: 31,
    letterSpacing: -0.4,
  },
  authorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
    marginBottom: 16,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.greenLight,
    alignItems: "center",
    justifyContent: "center",
  },
  authorCopy: {
    gap: 2,
  },
  authorName: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  authorRole: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 12.5,
  },

  /* Cinematic Cover Banner Image */
  coverBannerWrap: {
    width: "100%",
    height: 440,
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.soft,
    marginVertical: 20,
    ...shadow,
  },
  coverBannerWrapMobile: {
    height: 240,
    marginVertical: 14,
  },
  coverBannerImage: {
    width: "100%",
    height: "100%",
  },

  divider: {
    width: "100%",
    height: 1,
    backgroundColor: colors.line,
    marginVertical: 20,
  },
  markdownWrapper: {
    width: "100%",
    marginBottom: 28,
  },
  tagWrap: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginBottom: 32,
  },
  tagWrapLabel: {
    color: colors.muted,
    fontFamily: fonts.semiBold,
    fontSize: 13,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.soft,
  },
  tagPillText: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: 12,
  },

  /* Sidebar Styles */
  sidebarCard: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 22,
    gap: 16,
    ...shadow,
  },
  sidebarCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  sidebarCardTitle: {
    color: colors.ink,
    fontFamily: fonts.headingBold,
    fontSize: 16,
  },
  factList: {
    gap: 12,
  },
  factRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  factLabel: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13.5,
  },
  factValue: {
    color: colors.ink,
    fontFamily: fonts.semiBold,
    fontSize: 13.5,
  },

  /* Related Guides List in Sidebar */
  relatedList: {
    gap: 14,
  },
  relatedItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 8,
    borderRadius: radius.sm,
    backgroundColor: "#FAFBFB",
  },
  relatedItemHovered: {
    backgroundColor: colors.soft,
  },
  relatedThumb: {
    width: 68,
    height: 52,
    borderRadius: radius.xs,
    overflow: "hidden",
    backgroundColor: colors.soft,
    flexShrink: 0,
  },
  relatedThumbImg: {
    width: "100%",
    height: "100%",
  },
  relatedContent: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  relatedMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  relatedCategory: {
    color: colors.greenOnLight,
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
  relatedDot: {
    color: colors.muted,
    fontSize: 10,
  },
  relatedReadTime: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 11,
  },
  relatedTitle: {
    color: colors.ink,
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },

  /* Sidebar Action Card */
  sidebarActionCard: {
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    padding: 24,
    gap: 12,
    ...shadow,
  },
  actionIconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  actionCardTitle: {
    color: colors.white,
    fontFamily: fonts.headingBold,
    fontSize: 16,
  },
  actionCardCopy: {
    color: "rgba(255,255,255,0.72)",
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.white,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radius.sm,
    marginTop: 4,
  },
  actionBtnText: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 13,
  },

  /* Syndicated / RSS Styles */
  syndicationBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  syndicationLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  syndicationPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "rgba(34,81,214,0.16)",
  },
  syndicationPillText: {
    color: "#1D4ED8",
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  syndicationNotice: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  publisherHighlight: {
    color: colors.ink,
    fontFamily: fonts.bold,
  },
  categoryBadge: {
    color: colors.muted,
    fontFamily: fonts.semiBold,
    fontSize: 12,
  },
  rssExcerptBox: {
    backgroundColor: colors.soft,
    borderRadius: radius.md,
    padding: 20,
    marginVertical: 12,
    gap: 8,
  },
  rssExcerptHeading: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  rssExcerptCopy: {
    color: "#2C3E38",
    fontFamily: fonts.regular,
    fontSize: 15.5,
    lineHeight: 25,
  },
  externalCtaBox: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 24,
    gap: 16,
    marginVertical: 16,
    alignItems: "flex-start",
  },
  externalCtaNotice: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
  },
  readExternalBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: radius.sm,
    backgroundColor: "#1D4ED8",
  },
  readExternalBtnHovered: {
    backgroundColor: "#1E40AF",
  },
  readExternalBtnText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 14,
  },

  /* Verified Properties Bottom Banner */
  verifiedCtaBanner: {
    marginTop: 24,
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    flexWrap: "wrap",
  },
  verifiedCtaCopy: {
    flex: 1,
    minWidth: 260,
    gap: 4,
  },
  verifiedCtaTitle: {
    color: colors.white,
    fontFamily: fonts.headingBold,
    fontSize: 17,
  },
  verifiedCtaSub: {
    color: "rgba(255,255,255,0.72)",
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  ctaButtonGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  verifiedCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  verifiedCtaBtnText: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 13.5,
  },
  secondaryCtaBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  secondaryCtaBtnText: {
    color: colors.white,
    fontFamily: fonts.semiBold,
    fontSize: 13,
  },

  /* States */
  stateBox: {
    minHeight: 300,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  stateText: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  notFoundPanel: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 48,
    alignItems: "center",
    gap: 12,
  },
  notFoundTitle: {
    color: colors.ink,
    fontFamily: fonts.headingBold,
    fontSize: 20,
  },
  notFoundCopy: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: "center",
    maxWidth: 400,
  },
  primaryActionBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.ink,
  },
  primaryActionBtnText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
});

