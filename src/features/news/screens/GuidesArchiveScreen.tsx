import { pressedState } from "@/lib/a11yState";
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  RotateCcw,
  Search,
  X,
} from "@/components/icons";
import React, { memo, useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View, type TextStyle } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { openExternalUrl } from "@/lib/safeUrl";
import { AppChrome } from "@/components/AppChrome";
import { AppLink } from "@/components/ui";
import { RelatedPropertyHubs } from "@/components/RelatedPropertyHubs";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import { colors, fonts, layout, radius, shadow, webPointer } from "@/theme";
import { usePropertyGuides } from "../hooks/usePropertyGuides";
import { VideoGuideBadge } from "../components/VideoGuideBadge";
import type { WebPressState } from "@/lib/pressState";
import type { PropertyGuide } from "../types/news";
import { useGuideImage } from "../hooks/useGuideImage";
import {
  formatReadTime,
  getGuideCategoryLabel,
  getLocalizedGuideExcerpt,
  getLocalizedGuideTags,
  getLocalizedGuideTitle,
} from "../utils/guideTranslators";

type ArchiveTab = "All" | "Market News" | "Legal & Docs" | "Buyer & Seller";
const ARCHIVE_TABS: ArchiveTab[] = [
  "All",
  "Market News",
  "Legal & Docs",
  "Buyer & Seller",
];

const ArchiveGuideCard = memo(function ArchiveGuideCard({ guide }: { guide: PropertyGuide }) {
  const { t, language } = useTranslation();
  const isRss = guide.sourceType === "rss";

  const title = getLocalizedGuideTitle(guide, language);
  const excerpt = getLocalizedGuideExcerpt(guide, language);
  const categoryLabel = getGuideCategoryLabel(guide.category, t);
  const readTimeLabel = formatReadTime(guide.readTime, t, language);
  const image = useGuideImage(guide);
  const tags = getLocalizedGuideTags(guide, language);

  const handlePress = useCallback(() => {
    if (isRss) {
      openExternalUrl(guide.sourceUrl || guide.href);
      return;
    }
    router.push(guide.href as never);
  }, [isRss, guide.sourceUrl, guide.href]);

  const sourceLabel = isRss
    ? guide.sourceName || t("guides.externalNews")
    : t("guides.homeNetGuide");

  // An in-house guide is a page, so its card has to be a real <a href>:
  // AppLink renders one, and the comment on AppLink explains what a
  // <div role="link"> costs — Googlebot follows anchors only, so a card that
  // merely calls router.push leaves the guide reachable through the sitemap
  // and nothing else. An RSS card leaves the site, so it keeps the Pressable.
  const body = (
    <>
      <View style={styles.cardThumb}>
        <Image
          source={{ uri: image.uri }}
          style={styles.cardImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onError={image.onError}
        />
      </View>

      <View style={styles.cardBody}>
        <View style={styles.badgeRow}>
          {isRss ? (
            <View style={styles.rssBadge}>
              <Text numberOfLines={1} style={styles.rssBadgeText}>
                {guide.sourceName || t("guides.marketNewsSource")}
              </Text>
              <ExternalLink color="#1D4ED8" size={11} strokeWidth={2.2} />
            </View>
          ) : (
            <View style={styles.homeNetBadge}>
              <Text style={styles.homeNetBadgeText}>{t("guides.homeNetGuide")}</Text>
            </View>
          )}

          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{categoryLabel}</Text>
          </View>

          {guide.video ? <VideoGuideBadge /> : null}

          <Text style={styles.readTimeText}>{readTimeLabel}</Text>
        </View>

        <Text numberOfLines={2} style={styles.cardTitle}>
          {title}
        </Text>

        <Text numberOfLines={3} style={styles.cardExcerpt}>
          {excerpt}
        </Text>

        {tags && tags.length > 0 ? (
          <View style={styles.tagsRow}>
            {tags.slice(0, 3).map((tag) => (
              <View key={tag} style={styles.tagChip}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </>
  );

  if (isRss) {
    return (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${sourceLabel} - ${title}`}
        onPress={handlePress}
        style={({ pressed, hovered }: WebPressState) => [
          styles.card,
          hovered && styles.cardHovered,
          pressed && styles.cardPressed,
          webPointer,
        ]}
      >
        {body}
      </Pressable>
    );
  }

  return (
    <AppLink
      href={guide.href}
      accessibilityLabel={`${sourceLabel} - ${title}`}
      style={styles.card}
    >
      {body}
    </AppLink>
  );
});

export function GuidesArchiveScreen() {
  const { t } = useTranslation();
  const { isPhone, isTablet, width } = useResponsive();
  const [activeTab, setActiveTab] = useState<ArchiveTab>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, isError, refetch } = usePropertyGuides({ limit: 50 });
  const allGuides = useMemo(() => data?.items ?? [], [data]);

  const filteredGuides = useMemo(() => {
    let result = allGuides;

    // Filter by category tab
    if (activeTab === "Market News") {
      result = result.filter(
        (g) =>
          g.category === "Market" ||
          g.category === "Developments" ||
          g.category === "Investment" ||
          g.sourceType === "rss",
      );
    } else if (activeTab === "Legal & Docs") {
      result = result.filter(
        (g) => g.category === "Legal" || g.category === "Ownership",
      );
    } else if (activeTab === "Buyer & Seller") {
      result = result.filter(
        (g) =>
          g.category === "Buying" ||
          g.category === "Selling" ||
          g.category === "Renting",
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          (g.titleBn && g.titleBn.toLowerCase().includes(q)) ||
          g.excerpt.toLowerCase().includes(q) ||
          (g.excerptBn && g.excerptBn.toLowerCase().includes(q)) ||
          g.tags?.some((t) => t.toLowerCase().includes(q)) ||
          g.tagsBn?.some((t) => t.toLowerCase().includes(q)) ||
          g.category.toLowerCase().includes(q),
      );
    }

    return result;
  }, [allGuides, activeTab, searchQuery]);

  const numColumns = isPhone ? 1 : width < 1000 ? 2 : 3;

  const renderGuideItem = useCallback(
    ({ item }: { item: PropertyGuide }) => (
      <View
        style={[
          styles.gridItem,
          isTablet && styles.gridItemTablet,
          isPhone && styles.gridItemPhone,
        ]}
      >
        <ArchiveGuideCard guide={item} />
      </View>
    ),
    [isTablet, isPhone],
  );

  const keyExtractor = useCallback((item: PropertyGuide) => item.id, []);

  return (
    <AppChrome active="home">
      <View style={[styles.container, isPhone && styles.containerPhone]}>
        {/* Header Section */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("guides.archive.backToHomeAria")}
            onPress={() => router.push("/" as never)}
            style={({ hovered }: WebPressState) => [
              styles.backLink,
              hovered && { opacity: 0.7 },
              webPointer,
            ]}
          >
            <ArrowLeft color={colors.greenOnLight} size={16} />
            <Text style={styles.backLinkText}>{t("guides.archive.home")}</Text>
          </Pressable>

          <Text accessibilityRole="header" aria-level={1} style={[styles.title, isPhone && styles.titlePhone]}>
            {t("guides.archive.title")}
          </Text>
          <Text style={[styles.subtitle, isPhone && styles.subtitlePhone]}>
            {t("guides.archive.subtitle")}
          </Text>
        </View>

        {/* Filter Controls: Search & Category Pills */}
        <View style={styles.controlsWrap}>
          <View style={styles.searchBar}>
            <Search color={colors.muted} size={18} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t("guides.archive.searchPlaceholder")}
              placeholderTextColor="#899790"
              style={styles.searchInput}
              clearButtonMode="while-editing"
            />
            {searchQuery ? (
              <Pressable
                onPress={() => setSearchQuery("")}
                style={[styles.clearBtn, webPointer]}
                accessibilityRole="button"
                accessibilityLabel={t("guides.archive.clearSearchAria")}
              >
                <X color={colors.muted} size={16} />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.tabRow}>
            {ARCHIVE_TABS.map((tab) => {
              const isActive = activeTab === tab;
              const tabLabel =
                tab === "All"
                  ? t("guides.tabs.all")
                  : tab === "Market News"
                  ? t("guides.tabs.marketNews")
                  : tab === "Legal & Docs"
                  ? t("guides.tabs.legalDocs")
                  : t("guides.tabs.buyerSeller");
              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={({ hovered }: WebPressState) => [
                    styles.tabChip,
                    isActive && styles.tabChipActive,
                    hovered && !isActive && styles.tabChipHovered,
                    webPointer,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t("guides.archive.filterByTabAria", { tab: tabLabel })}
                  {...pressedState(isActive)}
                >
                  <Text
                    style={[
                      styles.tabChipText,
                      isActive && styles.tabChipTextActive,
                    ]}
                  >
                    {tabLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Content State Handling */}
        {isLoading ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator color={colors.green} size="large" />
            <Text style={styles.stateText}>{t("guides.archive.loading")}</Text>
          </View>
        ) : isError ? (
          <View style={styles.errorPanel}>
            <Text style={styles.errorTitle}>{t("guides.archive.errorTitle")}</Text>
            <Text style={styles.errorCopy}>
              {t("guides.archive.errorCopy")}
            </Text>
            <Pressable
              onPress={() => void refetch()}
              style={[styles.retryBtn, webPointer]}
            >
              <RotateCcw color={colors.white} size={15} />
              <Text style={styles.retryBtnText}>{t("guides.archive.retry")}</Text>
            </Pressable>
          </View>
        ) : filteredGuides.length === 0 ? (
          <View style={styles.emptyPanel}>
            <View style={styles.emptyIconWell}>
              <BookOpen color={colors.greenOnLight} size={24} />
            </View>
            <Text style={styles.emptyTitle}>{t("guides.archive.emptyTitle")}</Text>
            <Text style={styles.emptyCopy}>
              {searchQuery
                ? t("guides.archive.emptyWithQuery", { query: searchQuery })
                : t("guides.archive.emptyNoQuery")}
            </Text>
            <Pressable
              onPress={() => {
                setSearchQuery("");
                setActiveTab("All");
              }}
              style={[styles.resetBtn, webPointer]}
            >
              <Text style={styles.resetBtnText}>{t("guides.archive.clearFilters")}</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            key={`guides-grid-${numColumns}`}
            data={filteredGuides}
            renderItem={renderGuideItem}
            keyExtractor={keyExtractor}
            numColumns={numColumns}
            // The list does not scroll itself (the page does), so virtualising
            // it saves nothing and costs crawlability: only the first batch
            // reaches the exported HTML, and the rest of the guides have no
            // anchor pointing at them. The archive holds tens of items, not
            // thousands, so it renders whole.
            initialNumToRender={filteredGuides.length || 1}
            scrollEnabled={false}
            columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
            contentContainerStyle={styles.listContainer}
          />
        )}

        {/* Internal links from the content hub to the pages that matter:
            search, valuation, listing, and the busiest area pages. */}
        <RelatedPropertyHubs />
      </View>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1320,
    alignSelf: "center",
    paddingTop: 32,
    paddingBottom: 72,
  },
  containerPhone: {
    paddingTop: 20,
    paddingBottom: 48,
  },
  header: {
    gap: 8,
    marginBottom: 28,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: layout.touchTarget,
    alignSelf: "flex-start",
  },
  backLinkText: {
    color: colors.greenOnLight,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  eyebrow: {
    color: colors.greenOnLight,
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: colors.ink,
    fontFamily: fonts.headingExtraBold,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.8,
  },
  titlePhone: {
    fontSize: 25,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  subtitle: {
    maxWidth: 760,
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15.5,
    lineHeight: 24,
    marginTop: 4,
  },
  subtitlePhone: {
    fontSize: 14,
    lineHeight: 21,
  },

  /* Controls */
  controlsWrap: {
    gap: 16,
    marginBottom: 32,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    ...shadow,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontFamily: fonts.regular,
    fontSize: 14.5,
    color: colors.ink,
    outlineWidth: 0,
  } as TextStyle,
  clearBtn: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    // Keeps the cross where it was: the extra size goes over the bar's padding.
    marginRight: -12,
  },
  tabRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tabChip: {
    minHeight: layout.touchTarget,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  tabChipHovered: {
    borderColor: "rgba(11,26,23,0.24)",
    backgroundColor: colors.soft,
  },
  tabChipText: {
    color: colors.muted,
    fontFamily: fonts.semiBold,
    fontSize: 13,
  },
  tabChipTextActive: {
    color: colors.white,
    fontFamily: fonts.bold,
  },

  /* FlatList Grid Layout */
  listContainer: {
    width: "100%",
  },
  gridRow: {
    flexDirection: "row",
    gap: 22,
    marginBottom: 22,
  },
  gridItem: {
    flex: 1,
  },
  gridItemTablet: {},
  gridItemPhone: {
    width: "100%",
    marginBottom: 16,
  },

  /* Card */
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
    height: "100%",
    justifyContent: "space-between",
    ...shadow,
  },
  cardHovered: {
    borderColor: "rgba(11,26,23,0.22)",
    transform: [{ translateY: -2 }],
  },
  cardPressed: {
    opacity: 0.92,
  },
  cardThumb: {
    width: "100%",
    height: 190,
    backgroundColor: colors.soft,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardBody: {
    padding: 16,
    gap: 8,
    flex: 1,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  homeNetBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.greenLight,
  },
  homeNetBadgeText: {
    color: colors.greenOnLight,
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  rssBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "rgba(34,81,214,0.16)",
  },
  rssBadgeText: {
    color: "#1D4ED8",
    fontFamily: fonts.bold,
    fontSize: 11,
    maxWidth: 130,
  },
  categoryPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.soft,
  },
  categoryText: {
    color: colors.muted,
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
  readTimeText: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 12,
  },
  cardTitle: {
    color: colors.ink,
    fontFamily: fonts.headingBold,
    fontSize: 16,
    lineHeight: 22,
  },
  cardExcerpt: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  tagChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.xs,
    backgroundColor: colors.soft,
  },
  tagText: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 11,
  },

  /* States */
  stateContainer: {
    minHeight: 240,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  stateText: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  emptyPanel: {
    alignItems: "center",
    gap: 10,
    padding: 40,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  emptyIconWell: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: colors.greenLight,
  },
  emptyTitle: {
    color: colors.ink,
    fontFamily: fonts.headingBold,
    fontSize: 18,
  },
  emptyCopy: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: "center",
    maxWidth: 440,
  },
  resetBtn: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.soft,
  },
  resetBtnText: {
    color: colors.greenOnLight,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  errorPanel: {
    alignItems: "center",
    gap: 10,
    padding: 36,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  errorTitle: {
    color: "#B91C1C",
    fontFamily: fonts.headingBold,
    fontSize: 17,
  },
  errorCopy: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.ink,
  },
  retryBtnText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
});
