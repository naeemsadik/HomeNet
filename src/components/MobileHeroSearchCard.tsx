import React, { useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import {
  Bookmark,
  Calculator,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "@/components/icons";
import { colorTokens, fonts, radius, webPointer, brandButtonState } from "@/theme";
import { useTranslation } from "@/i18n";
import { useWindowSize } from "@/hooks/useResponsive";
import { AreaPicker, type AreaLocationSelection } from "./AreaPicker";
import { AdvancedFiltersModal } from "./AdvancedFiltersModal";
import { trackSearchFilter } from "@/lib/analytics";
import type { GeoPoint } from "@/lib/areaMatcher";
import {
  countActiveFilters,
  defaultSearchFilters,
  filtersToParams,
  type SearchFilters,
  type SearchPurpose,
} from "@/features/property/utils/searchFilters";
import type { Area } from "@/types/api";
import { isSignedOut, useAuthStore } from "@/stores/authStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { MESS_ENABLED } from "@/lib/features";

type MobileTab = "buy" | "rent" | "holiday";

const SEARCH_TABS: MobileTab[] = ["buy", "rent", "holiday"];
/** The tab labels grow with the phone's text size, but only this far: a four-column row has no room for more. */
const TAB_MAX_FONT_SCALE = 1.2;
/** Under this width a four-column row cannot fit "Holiday" at the usual size, so the labels step down one size. */
const NARROW_TAB_WIDTH = 340;

/** A label of two or more words can wrap at a space; a single word cannot without breaking. */
const canWrap = (label: string) => /\s/.test(label.trim());

export function MobileHeroSearchCard() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const signedOut = useAuthStore(isSignedOut);
  const [activeTab, setActiveTab] = useState<MobileTab>("buy");
  // The hydration-safe size: the pre-rendered website must render the same markup the phone first sees.
  const narrowTabs = useWindowSize().width < NARROW_TAB_WIDTH;
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [customAreaName, setCustomAreaName] = useState<string | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<GeoPoint | null>(null);
  const [areaPickerOpen, setAreaPickerOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>(defaultSearchFilters);

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);
  const hasActiveFilters = activeFilterCount > 0;

  const purposeForTab = (tab: MobileTab): SearchPurpose => {
    switch (tab) {
      case "holiday":
        return "short-let";
      case "rent":
        return "rent";
      case "buy":
      default:
        return "sale";
    }
  };

  const handleTabChange = (tab: MobileTab) => {
    setActiveTab(tab);
    setFilters((prev) => ({
      ...prev,
      availability: "available",
    }));
  };

  const clearLocationSelection = () => {
    setSelectedArea(null);
    setSelectedCity(null);
    setCustomAreaName(null);
    setSelectedCoords(null);
  };

  const applyLocationSelection = (loc: AreaLocationSelection) => {
    setSelectedArea(loc.area);
    setSelectedCity(loc.city);
    setCustomAreaName(loc.area ? null : (loc.areaName ?? null));
    setSelectedCoords(loc.coordinates ?? null);
  };

  const handleSearch = () => {
    const target = activeTab === "buy" ? "/buy" : "/rent";
    const params = new URLSearchParams(
      filtersToParams({
        ...filters,
        purpose: purposeForTab(activeTab),
        query: "",
        area: "",
      })
    );

    const city = selectedCity || selectedArea?.city || null;
    const areaName = selectedArea?.name || customAreaName || null;
    if (city) params.set("city", city);
    if (areaName) params.set("location", areaName);
    if (selectedCoords) {
      params.set("lat", String(selectedCoords.lat));
      params.set("lng", String(selectedCoords.lng));
    }

    trackSearchFilter({
      purpose: purposeForTab(activeTab),
      location: areaName || city || undefined,
      propertyType: filters.propertyType !== "all" ? filters.propertyType : undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      beds: filters.minBedrooms || filters.maxBedrooms || undefined,
    });

    // Without it Browse opens on its own search card and the visitor has to search again.
    params.set("searched", "1");
    router.push(`${target}?${params.toString()}` as never);
  };

  const primaryButtonLabel =
    activeTab === "holiday"
      ? t("search.searchHolidayStays")
      : activeTab === "rent"
      ? t("search.searchHomesForRent")
      : t("search.searchHomesForSale");

  const locationDisplayText = selectedArea
    ? selectedCity
      ? `${selectedArea.name}, ${selectedCity}`
      : selectedArea.name
    : customAreaName
    ? selectedCity
      ? `${customAreaName}, ${selectedCity}`
      : customAreaName
    : selectedCity;

  const searchLabel =
    activeTab === "holiday"
      ? t("search.mobileHero.labelHoliday")
      : activeTab === "rent"
      ? t("search.mobileHero.labelRent")
      : t("search.mobileHero.labelBuy");

  return (
    <View style={styles.container}>
      <View style={styles.panel}>
        {/* 1. Transaction type: underlined tabs. All four share ONE row, each column as wide as its
            label needs: in four equal columns the Bangla "Shared living" wrapped at 360 px while
            "Rent" had room to spare. The row itself never wraps (that left Shared living alone on a
            second row). Only a label of two or more words may shrink and wrap, so no single word
            is ever broken. */}
        <View style={styles.tabsRow}>
          <View style={styles.tabList} accessibilityRole="tablist">
            {SEARCH_TABS.map((tab) => {
              const isSelected = activeTab === tab;
              const tabLabel =
                tab === "buy"
                  ? t("search.tabs.buy")
                  : tab === "rent"
                  ? t("search.tabs.rent")
                  : t("search.tabs.holidayStay");

              return (
                <Pressable
                  key={tab}
                  accessibilityRole="tab"
                  aria-selected={isSelected}
                  accessibilityLabel={tabLabel}
                  onPress={() => handleTabChange(tab)}
                  style={({ pressed }) => [styles.tab, canWrap(tabLabel) && styles.tabWraps, webPointer, pressed && styles.tabPressed]}
                >
                  <Text
                    numberOfLines={2}
                    maxFontSizeMultiplier={TAB_MAX_FONT_SCALE}
                    style={[styles.tabText, narrowTabs && styles.tabTextNarrow, isSelected && styles.tabTextActive]}
                  >
                    {tabLabel}
                  </Text>
                  {isSelected ? <View style={styles.tabUnderline} /> : null}
                </Pressable>
              );
            })}
          </View>
          {/* Opens its own page, so a link beside the tabs rather than one of them. */}
          {MESS_ENABLED ? (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={t("mess.tab")}
              onPress={() => router.push("/mess" as never)}
              style={({ pressed }) => [styles.tab, canWrap(t("mess.tab")) && styles.tabWraps, webPointer, pressed && styles.tabPressed]}
            >
              <Text
                numberOfLines={2}
                maxFontSizeMultiplier={TAB_MAX_FONT_SCALE}
                style={[styles.tabText, narrowTabs && styles.tabTextNarrow]}
              >
                {t("mess.tab")}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.panelBody}>
          <Text style={styles.panelLabel}>{searchLabel}</Text>

          {/* 3. Where: opens the area picker; filters sit beside it */}
          <View style={styles.searchBox}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                locationDisplayText
                  ? t("hero.filterByAreaWithLocation", { location: locationDisplayText })
                  : t("hero.filterByArea")
              }
              onPress={() => setAreaPickerOpen(true)}
              style={[styles.searchBoxInputTrigger, webPointer]}
            >
              <Search color={colorTokens.ink} size={20} strokeWidth={2.2} />
              <Text
                // Two lines: at 320 points, or with a large font, the placeholder was cut to "keyw...".
                numberOfLines={2}
                style={[styles.searchBoxText, !locationDisplayText && styles.searchBoxPlaceholder]}
              >
                {locationDisplayText || t("search.placeholder")}
              </Text>
            </Pressable>

            {locationDisplayText ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("hero.clearLocation")}
                onPress={(e) => {
                  e.stopPropagation?.();
                  clearLocationSelection();
                }}
                style={[styles.clearBtn, webPointer]}
              >
                <X color={colorTokens.subtle} size={16} />
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                hasActiveFilters
                  ? t("hero.openFiltersWithCount", { count: activeFilterCount })
                  : t("hero.openFilters")
              }
              onPress={() => setFilterModalOpen(true)}
              style={({ pressed }) => [
                styles.filterBtn,
                hasActiveFilters && styles.filterBtnActive,
                webPointer,
                pressed && { opacity: 0.8 },
              ]}
            >
              <SlidersHorizontal
                color={hasActiveFilters ? colorTokens.brandText : colorTokens.muted}
                size={18}
                strokeWidth={2}
              />
              {hasActiveFilters ? (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={primaryButtonLabel}
            onPress={handleSearch}
            style={({ hovered, pressed }: any) => [
              styles.primaryButton,
              webPointer,
              hovered && brandButtonState.hovered,
              pressed && brandButtonState.pressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>{t("hero.search")}</Text>
          </Pressable>
        </View>
      </View>

      {/* 4. Signed out: invite to sign in, as a quiet card */}
      {signedOut ? (
        <View style={styles.signInCard}>
          <Text style={styles.signInTitle}>{t("search.mobileHero.signInTitle")}</Text>
          <Text style={styles.signInCopy}>{t("search.mobileHero.signInCopy")}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("search.mobileHero.signInButton")}
            onPress={() => useAuthModalStore.getState().open()}
            style={({ pressed }) => [styles.signInButton, webPointer, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.signInButtonText}>{t("search.mobileHero.signInButton")}</Text>
          </Pressable>
        </View>
      ) : null}

      {/* 5. Quick navigation list (clean action rows) */}
      <View style={styles.quickNavCard}>
        {/* Row 1: Request property valuation */}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t("home.requestValuation")}
          onPress={() => router.push("/instant-valuation" as never)}
          style={({ pressed }) => [
            styles.quickNavRow,
            webPointer,
            pressed && { backgroundColor: colorTokens.surfaceSunken },
          ]}
        >
          <View style={styles.quickNavRowLeft}>
            <View style={styles.quickNavIconWrap}>
              <Calculator color={colorTokens.brandText} size={18} strokeWidth={2} />
            </View>
            <Text style={styles.quickNavText}>{t("home.requestValuation")}</Text>
          </View>
          <ChevronRight color={colorTokens.subtle} size={18} />
        </Pressable>

        <View style={styles.quickNavDivider} />

        {/* Row 2: Saved searches & alerts */}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t("home.savedSearches")}
          onPress={() => {
            if (!user) {
              useAuthModalStore.getState().open(() => router.push("/saved" as never));
            } else {
              router.push("/saved" as never);
            }
          }}
          style={({ pressed }) => [
            styles.quickNavRow,
            webPointer,
            pressed && { backgroundColor: colorTokens.surfaceSunken },
          ]}
        >
          <View style={styles.quickNavRowLeft}>
            <View style={styles.quickNavIconWrap}>
              <Bookmark color={colorTokens.brandText} size={18} strokeWidth={2} />
            </View>
            <Text style={styles.quickNavText}>{t("home.savedSearches")}</Text>
          </View>
          <ChevronRight color={colorTokens.subtle} size={18} />
        </Pressable>
      </View>

      {/* Location Picker Modal */}
      <AreaPicker
        allowCitySelection
        enableGooglePlaces
        initialCity={selectedCity ?? undefined}
        visible={areaPickerOpen}
        onClose={() => setAreaPickerOpen(false)}
        selectedArea={selectedArea}
        onSelect={(area) => {
          setSelectedArea(area);
          setSelectedCity(area?.city ?? null);
          setCustomAreaName(null);
          setSelectedCoords(null);
          setAreaPickerOpen(false);
        }}
        onSelectLocation={(loc) => {
          applyLocationSelection(loc);
          setAreaPickerOpen(false);
        }}
      />

      {/* Advanced Filters Modal */}
      <AdvancedFiltersModal
        visible={filterModalOpen}
        filters={filters}
        onClose={() => setFilterModalOpen(false)}
        onApply={(updated) => setFilters(updated)}
        onReset={() => setFilters(defaultSearchFilters)}
        fixedLocation={selectedArea?.name}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingBottom: 20,
  },
  // A white sheet over the lower edge of the hero photo, like the website's search card.
  panel: {
    backgroundColor: colorTokens.surface,
    borderRadius: radius.lg,
    overflow: "hidden",
    ...(Platform.select({
      web: { boxShadow: "0 18px 40px -18px rgba(11, 26, 23, 0.35)" },
      default: {
        shadowColor: colorTokens.ink,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
        elevation: 8,
      },
    }) ?? {}),
  },
  // One row, never wrapping: four equal columns (the three tabs take three, Shared living one).
  tabsRow: {
    borderBottomWidth: 1,
    borderBottomColor: colorTokens.divider,
    paddingHorizontal: 8,
    width: "100%",
    flexDirection: "row",
    alignItems: "stretch",
    columnGap: 4,
  },
  tabList: {
    flexGrow: 3,
    flexShrink: 1,
    flexBasis: "auto",
    flexDirection: "row",
    alignItems: "stretch",
    columnGap: 4,
  },
  tab: {
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: "auto",
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  tabWraps: { flexShrink: 1, minWidth: 0 },
  tabPressed: { opacity: 0.7 },
  tabText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colorTokens.muted,
    textAlign: "center",
  },
  tabTextNarrow: { fontSize: 13, lineHeight: 18 },
  tabTextActive: {
    fontFamily: fonts.bold,
    color: colorTokens.brandText,
  },
  tabUnderline: {
    position: "absolute",
    bottom: -1,
    height: 3,
    width: "70%",
    maxWidth: 48,
    borderRadius: 2,
    backgroundColor: colorTokens.brand,
  },
  panelBody: {
    padding: 16,
    gap: 14,
  },
  panelLabel: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colorTokens.ink,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colorTokens.surfaceSunken,
    borderRadius: radius.md,
    // minHeight, not height: with a very large font the two-line placeholder was cut.
    minHeight: 54,
    paddingVertical: 4,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchBoxInputTrigger: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 46,
    alignSelf: "stretch",
  },
  searchBoxText: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 14.5,
    color: colorTokens.ink,
  },
  searchBoxPlaceholder: {
    fontFamily: fonts.regular,
    color: colorTokens.muted,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 8,
    height: 36,
    gap: 6,
    borderLeftWidth: 1,
    borderLeftColor: colorTokens.divider,
  },
  filterBtnActive: {
    borderLeftColor: colorTokens.divider,
  },
  filterBadge: {
    backgroundColor: colorTokens.brand,
    borderRadius: radius.pill,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colorTokens.onBrand,
  },
  primaryButton: {
    backgroundColor: colorTokens.brand,
    borderRadius: radius.md,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  primaryButtonText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colorTokens.onBrand,
    letterSpacing: -0.2,
  },
  signInCard: {
    backgroundColor: colorTokens.surfaceSunken,
    borderRadius: radius.lg,
    padding: 20,
    marginTop: 16,
    gap: 8,
  },
  signInTitle: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colorTokens.ink,
  },
  signInCopy: {
    fontFamily: fonts.regular,
    fontSize: 14.5,
    lineHeight: 21,
    color: colorTokens.muted,
  },
  signInButton: {
    alignSelf: "flex-start",
    marginTop: 8,
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colorTokens.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  signInButtonText: {
    fontFamily: fonts.bold,
    fontSize: 14.5,
    color: colorTokens.ink,
  },
  quickNavCard: {
    backgroundColor: colorTokens.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colorTokens.divider,
    marginTop: 14,
    overflow: "hidden",
  },
  quickNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  // The label wraps inside the row; without these it pushed the arrow off a narrow card.
  quickNavRowLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  quickNavIconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: colorTokens.surfaceSunken,
    alignItems: "center",
    justifyContent: "center",
  },
  quickNavText: {
    flexShrink: 1,
    fontFamily: fonts.semiBold,
    fontSize: 14.5,
    color: colorTokens.ink,
  },
  quickNavDivider: {
    height: 1,
    backgroundColor: colorTokens.divider,
    marginLeft: 60,
  },
});
