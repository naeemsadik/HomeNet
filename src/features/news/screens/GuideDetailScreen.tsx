import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, ExternalLink, Layers, Share2, ShieldCheck, User } from "@/components/icons";
import React, { memo, useMemo } from "react";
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
import { colors, fonts, layout, radius, shadow, webPointer } from "@/theme";
import { FaqSection } from "@/components/FaqSection";
import { GuideCaution, GuideNotice, GuideSources } from "../components/GuideCredits";
import { GuideRiskNote } from "../components/GuideRiskNote";
import { GuideLink } from "../components/GuideLink";
import { GuideVideoEmbed } from "../components/GuideVideoEmbed";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { usePropertyGuide, usePropertyGuides } from "../hooks/usePropertyGuides";
import type { WebPressState } from "@/lib/pressState";
import type { GuideSnapshot } from "../hooks/usePropertyGuides";
import type { PropertyGuide } from "../types/news";
import { useGuideImage } from "../hooks/useGuideImage";
import {
  formatGuideDate,
  formatReadTime,
  getGuideCategoryLabel,
  getLocalizedGuideContent,
  getLocalizedGuideExcerpt,
  getLocalizedGuideFaq,
  getLocalizedGuideTags,
  getLocalizedGuideTitle,
} from "../utils/guideTranslators";

interface GuideDetailScreenProps {
  slug: string;
  /** The article text the build put in this page, if this is the page the visitor landed on. */
  snapshot?: GuideSnapshot;
}

/** Above the number of guides we have, so the related ones are found wherever they sit in the list. */
const ALL_GUIDES = 200;

/** Read out and hyphenated as Bangla on a page that is otherwise English. */
const BANGLA_TEXT = Platform.OS === "web" ? ({ lang: "bn" } as object) : {};

/** Related guide mini card for editorial sidebar */
const RelatedGuideMiniItem = memo(function RelatedGuideMiniItem({
  guide,
}: {
  guide: PropertyGuide;
}) {
  const { t, language } = useTranslation();
  const title = getLocalizedGuideTitle(guide, language);
  const categoryLabel = getGuideCategoryLabel(guide.category, t);
  const readTimeLabel = formatReadTime(guide.readTime, t, language);
  const image = useGuideImage(guide);

  return (
    <GuideLink
      accessibilityLabel={title}
      guide={guide}
      hoverStyle={styles.relatedItemHovered}
      style={styles.relatedItem}
    >
      <View style={styles.relatedThumb}>
        <Image
          source={{ uri: image.uri }}
          style={styles.relatedThumbImg}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onError={image.onError}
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
    </GuideLink>
  );
});

export function GuideDetailScreen({ slug, snapshot }: GuideDetailScreenProps) {
  const { t, language, setLanguage } = useTranslation();
  const { isPhone, isWide, width } = useResponsive();
  const isMobile = isPhone || width < 900;

  const { data: guide, isLoading, isError, refetch } = usePropertyGuide(slug, snapshot);
  const { data: allGuidesData } = usePropertyGuides({ limit: ALL_GUIDES });

  const isRss = guide?.sourceType === "rss";
  const guideTitle = getLocalizedGuideTitle(guide, language);
  const guideExcerpt = getLocalizedGuideExcerpt(guide, language);
  const guideContent = getLocalizedGuideContent(guide, language);
  const guideTags = getLocalizedGuideTags(guide, language);
  const categoryLabel = getGuideCategoryLabel(guide?.category, t);
  const readTimeLabel = formatReadTime(guide?.readTime, t, language);

  const cover = useGuideImage(guide);

  // The guides this one names, then others on the same subject.
  const relatedGuides = useMemo(() => {
    const others = (allGuidesData?.items ?? []).filter((item) => item.slug !== slug && item.id !== guide?.id);
    const chosen = (guide?.related ?? []).flatMap((next) => others.find((item) => item.slug === next) ?? []);
    const sameSubject = others.filter((item) => item.category === guide?.category && !chosen.includes(item));
    return [...chosen, ...sameSubject, ...others.filter((item) => !chosen.includes(item) && !sameSubject.includes(item))].slice(0, 4);
  }, [allGuidesData, slug, guide?.id, guide?.related, guide?.category]);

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
            ? `${(language === "bn" && guide.seoTitleBn) || guide.seoTitle || guideTitle} - HomeNet BD`
            : "Property Guide - HomeNet BD"
        }
        // The short search description is English; a Bengali reader keeps the Bengali excerpt.
        description={
          (language === "bn" && guide?.seoDescriptionBn) ||
          (guide?.seoDescription && guideExcerpt === guide.excerpt ? guide.seoDescription : guideExcerpt) ||
          "Property advice, land verification procedures and Dhaka market updates."
        }
        noindex={!isLoading && !isError && !guide ? true : undefined}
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
            style={({ hovered }: WebPressState) => [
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
              accessibilityRole="button"
              onPress={handleShare}
              style={({ hovered }: WebPressState) => [
                styles.shareBtn,
                hovered && { opacity: 0.7 },
                webPointer,
              ]}
              accessibilityLabel={t("guides.detail.shareAria")}
            >
              <Share2 color={colors.muted} size={15} />
              {/* On a phone the two labels do not fit on one line, least of all in Bangla. */}
              {isPhone ? null : <Text style={styles.shareBtnText}>{t("guides.detail.share")}</Text>}
            </Pressable>
          )}
        </View>

        {/* Loading State */}
        {isLoading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator color={colors.green} size="large" />
            <Text style={styles.stateText}>{t("guides.detail.loading")}</Text>
          </View>
        ) : !guide && isError ? (
          // The API did not answer. That says nothing about whether the guide exists.
          <View style={styles.notFoundPanel} testID="guide-load-error">
            <BookOpen color={colors.muted} size={32} />
            <Text style={styles.notFoundTitle}>{t("guides.detail.loadErrorTitle")}</Text>
            <Text style={styles.notFoundCopy}>{t("guides.detail.loadErrorCopy")}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void refetch()}
              style={({ pressed }) => [styles.primaryActionBtn, pressed && { opacity: 0.7 }, webPointer]}
              testID="guide-retry"
            >
              <Text style={styles.primaryActionBtnText}>{t("guides.archive.retry")}</Text>
            </Pressable>
          </View>
        ) : !guide ? (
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
                      source={{ uri: cover.uri }}
                      style={styles.coverBannerImage}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      transition={200}
                      onError={cover.onError}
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
                      style={({ pressed, hovered }: WebPressState) => [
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
                      style={({ hovered }: WebPressState) => [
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

                  <GuideNotice guide={guide} />

                  {/* The page is served in English, so a Bangla reader who
                      searched in Bangla sees at once that it is here in Bangla. */}
                  {language === "en" && guide.titleBn && guide.excerptBn ? (
                    <View style={styles.banglaBox}>
                      <Text {...BANGLA_TEXT} style={styles.banglaTitle}>{guide.titleBn}</Text>
                      <Text {...BANGLA_TEXT} style={styles.banglaCopy}>{guide.excerptBn}</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t("guides.credits.readInBanglaAria")}
                        onPress={() => setLanguage("bn")}
                        style={({ hovered }: WebPressState) => [styles.banglaBtn, hovered && { opacity: 0.7 }, webPointer]}
                      >
                        <Text {...BANGLA_TEXT} style={styles.banglaBtnText}>{t("guides.credits.readInBangla")}</Text>
                      </Pressable>
                    </View>
                  ) : null}

                  {/* A video guide opens with its video; the cover is only a
                      stock photo, so it stays on the guide cards. */}
                  {guide.video ? (
                    <GuideVideoEmbed title={guideTitle} video={guide.video} />
                  ) : guide.coverImage === null ? null : (
                    <View
                      style={[
                        styles.coverBannerWrap,
                        isMobile && styles.coverBannerWrapMobile,
                      ]}
                    >
                      <Image
                        accessibilityLabel={(language === "bn" && guide.coverImage?.altBn) || guide.coverImage?.alt || undefined}
                        source={{ uri: cover.uri }}
                        style={styles.coverBannerImage}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                        transition={200}
                        onError={cover.onError}
                      />
                    </View>
                  )}

                  <View style={styles.divider} />

                  {guide.riskNote ? <GuideRiskNote note={guide.riskNote} /> : null}

                  {/* Markdown Body Content */}
                  <View style={styles.markdownWrapper}>
                    <MarkdownRenderer
                      content={guideContent}
                    />
                    {/* A Content Portal guide arrives whole: no text means it has
                        none (a video or a photo story), not that it is loading. */}
                    {guide.contentMarkdown || guide.origin === "api" ? null : isError ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => void refetch()}
                        style={[styles.retryRow, webPointer]}
                      >
                        <Text style={styles.stateText}>{t("guides.credits.textFailed")}</Text>
                        <Text style={styles.backBtnText}>{t("guides.archive.retry")}</Text>
                      </Pressable>
                    ) : (
                      <ActivityIndicator color={colors.green} style={styles.textLoading} />
                    )}
                  </View>

                  {/* The questions behind the FAQPage markup above. Both come
                      from guide.faq, so the two cannot drift apart. */}
                  {!isRss && guide.faq?.length ? (
                    <View style={styles.markdownWrapper}>
                      <FaqSection entries={getLocalizedGuideFaq(guide.faq, language)} title={t("faq.guideHeading")} />
                    </View>
                  ) : null}

                  <GuideSources guide={guide} />
                  <GuideCaution guide={guide} />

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
                        style={({ hovered }: WebPressState) => [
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
                        style={({ hovered }: WebPressState) => [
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
                      {isRss
                        ? guide.sourceName || t("guides.detail.externalNews")
                        : guide.sources?.length
                          ? t("guides.credits.sourcesBelow")
                          : t("guides.credits.homeNetTeam")}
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
                  style={({ hovered }: WebPressState) => [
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
    gap: 12,
    marginBottom: 12,
    width: "100%",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
    minHeight: layout.touchTarget,
  },
  backBtnText: {
    flexShrink: 1,
    color: colors.greenOnLight,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minWidth: layout.touchTarget,
    minHeight: layout.touchTarget,
    paddingHorizontal: 12,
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
          position: "sticky" as "relative",
          top: 96,
        }
      : {}),
  },
  sidebarColumnMobile: {
    width: "100%",
    position: "relative",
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

  banglaBox: {
    gap: 6,
    padding: 16,
    marginTop: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  banglaTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: 16, lineHeight: 25 },
  banglaCopy: { color: colors.muted, fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 23 },
  banglaBtn: { minHeight: layout.touchTarget, justifyContent: "center", alignSelf: "flex-start" },
  banglaBtnText: { color: colors.greenOnLight, fontFamily: fonts.bold, fontSize: 14.5, textDecorationLine: "underline" },
  retryRow: { minHeight: layout.touchTarget, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 12 },
  textLoading: { marginVertical: 24 },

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

