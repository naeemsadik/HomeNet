import React, { useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { parseSearchQuery, textWithoutArea } from "@/features/property/utils/searchQuery";
import {
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "@/components/icons";
import { colorTokens, colors, fonts, radius, webPointer, brandButtonState } from "@/theme";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import { SearchTabs, type SearchTabType } from "./SearchTabs";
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

export type HeroSearchTab = SearchTabType;

interface HeroSearchWidgetProps {
  initialTab?: HeroSearchTab;
  onSearch?: (query: string, tab: HeroSearchTab, area?: Area | null) => void;
  /** Inside a shell that already owns the radius and shadow (the hero dock). */
  docked?: boolean;
}

export function HeroSearchWidget({
  initialTab = "buy",
  onSearch,
  docked = false,
}: HeroSearchWidgetProps) {
  const { t } = useTranslation();
  const { isPhone } = useResponsive();
  const [activeTab, setActiveTab] = useState<HeroSearchTab>(initialTab);
  const [query, setQuery] = useState("");
  const [areaPickerOpen, setAreaPickerOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [customAreaName, setCustomAreaName] = useState<string | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<GeoPoint | null>(null);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>(defaultSearchFilters);


  // The one shared count, so the badge can no longer claim four filters while
  // the search applies one.
  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);
  const hasActiveFilters = activeFilterCount > 0;

  /** The tab is the search's intent; the filters carry it into the URL. */
  const purposeForTab = (tab: HeroSearchTab): SearchPurpose =>
    tab === "short-let" ? "short-let" : tab === "rent" ? "rent" : "sale";

  // Switching tabs keeps the query, the area and every filter that still
  // applies. A new tab always opens on what is still available; closed
  // listings are one press away inside Buy and Rent.
  const handleTabChange = (tab: HeroSearchTab) => {
    // Mess & Seats is its own search, campus first, so the tab opens it.
    if (tab === "mess") {
      router.push("/mess" as never);
      return;
    }
    setActiveTab(tab);
    setFilters((prev) => ({ ...prev, availability: "available" }));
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

  const activeLocationLabel = selectedArea
    ? selectedCity
      ? `${selectedArea.name}, ${selectedCity}`
      : selectedArea.name
    : customAreaName
    ? selectedCity
      ? `${customAreaName}, ${selectedCity}`
      : customAreaName
    : selectedCity;

  const hasLocationSelection = Boolean(activeLocationLabel);

  const locationParams = (params: URLSearchParams) => {
    const city = selectedCity || selectedArea?.city || null;
    const areaName = selectedArea?.name || customAreaName || null;
    if (city) params.set("city", city);
    if (areaName) params.set("location", areaName);
    if (selectedCoords) {
      params.set("lat", String(selectedCoords.lat));
      params.set("lng", String(selectedCoords.lng));
    }
  };

  const handleSearch = () => {
    if (onSearch) {
      onSearch(query, activeTab, selectedArea);
      return;
    }
    // What the words say wins over the tab: "basa vara badda" typed on Buy is
    // a search for flats to rent in Badda (see searchQuery.ts).
    const typed = parseSearchQuery(query);
    if (typed.shared && !typed.purpose && !typed.propertyType && activeTab !== "short-let") {
      const place = selectedArea?.name || customAreaName || typed.areaName || typed.text;
      router.push((place ? `/mess?location=${encodeURIComponent(place)}` : "/mess") as never);
      return;
    }
    const tab: HeroSearchTab =
      activeTab === "short-let" ? activeTab : typed.purpose === "rent" ? "rent" : typed.purpose === "sale" ? "buy" : activeTab;
    const target = tab === "buy" ? "/buy" : "/rent";
    const pickedPlace = Boolean(selectedArea || selectedCity || customAreaName);
    // An area in the middle of an address stays where it was typed, in the query.
    const textBesideArea = textWithoutArea(typed);
    const typedPlace = !pickedPlace && typed.areaName && textBesideArea !== null ? typed.areaName : null;
    const resolvedPropertyType =
      filters.propertyType === "all" && typed.propertyType ? typed.propertyType : filters.propertyType;
    // Keep "billboard" in the query when an area was extracted so Browse filters
    // for billboards and SpaceGuideNotice can show the billboard guide on empty results.
    const nextQuery = typedPlace
      ? typed.unlisted === "billboard"
        ? ["billboard", typed.text].filter(Boolean).join(" ")
        : typed.text
      : query.trim();
    // Bug 2: the hero used to write only price, beds, baths and verified, so
    // amenities and size were counted on the badge and then dropped. One
    // serializer now writes every filter Browse knows how to read.
    const params = new URLSearchParams(
      filtersToParams({
        ...filters,
        propertyType: resolvedPropertyType,
        purpose: purposeForTab(tab),
        query: nextQuery,
        // The area goes in as city + location below, which is the pair Browse
        // has always read.
        area: "",
      })
    );
    locationParams(params);
    if (typedPlace) params.set("location", typedPlace);
    // Without it Browse opens on its own search card and the visitor has to search again.
    params.set("searched", "1");
    trackSearchFilter({
      purpose: purposeForTab(tab),
      location: typedPlace || query.trim() || undefined,
      propertyType: resolvedPropertyType !== "all" ? resolvedPropertyType : undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      beds: filters.minBedrooms || filters.maxBedrooms || undefined,
    });
    const qs = params.toString();
    router.push((qs ? `${target}?${qs}` : target) as never);
  };

  const placeholder =
    activeTab === "short-let"
      ? t("hero.placeholders.shortLet")
      : t("hero.placeholders.buyRent");

  return (
    <View style={[styles.card, isPhone && styles.cardPhone, docked && styles.cardDocked]}>
      <SearchTabs activeTab={activeTab} compact={isPhone} onChange={handleTabChange} />

      <View style={styles.rule} />

      <View style={[styles.inputRow, isPhone && styles.inputRowPhone]}>
        {/* The query and the area are one control group: one fill, one height,
            a divider between them on desktop and stacked on a phone. */}
        <View style={[styles.group, isPhone && styles.groupPhone]}>
          <View style={[styles.field, isPhone && styles.fieldPhone]}>
            <Search color={colors.muted} size={19} strokeWidth={2} />
            <TextInput
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              placeholder={placeholder}
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              style={[styles.input, isPhone && styles.inputPhone]}
              value={query}
            />
            {query ? (
              <Pressable
                accessibilityLabel={t("hero.clearSearch")}
                onPress={() => setQuery("")}
                style={[styles.clear, webPointer]}
              >
                <X color={colors.muted} size={16} />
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
              style={({ hovered }: any) => [
                styles.filterButton,
                hasActiveFilters && styles.filterButtonActive,
                hovered && styles.filterButtonHovered,
                webPointer,
              ]}
            >
              <SlidersHorizontal
                color={hasActiveFilters ? colorTokens.brandText : colors.muted}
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

          {!isPhone ? <View style={styles.groupDivider} /> : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              activeLocationLabel
                ? t("hero.filterByAreaWithLocation", { location: activeLocationLabel })
                : t("hero.filterByArea")
            }
            onPress={() => setAreaPickerOpen(true)}
            style={({ hovered }: any) => [
              styles.areaButton,
              isPhone && styles.areaButtonPhone,
              hasLocationSelection && styles.areaButtonActive,
              hovered && styles.areaButtonHovered,
              webPointer,
            ]}
          >
            <MapPin
              color={hasLocationSelection ? colors.greenOnLight : colors.muted}
              size={16}
              strokeWidth={2}
            />
            <Text
              numberOfLines={1}
              style={[styles.areaLabel, hasLocationSelection && styles.areaLabelActive]}
            >
              {activeLocationLabel || t("hero.allLocations")}
            </Text>
            {hasLocationSelection ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("hero.clearLocation")}
                // The glyph is 14px; the target has to be a thumb's width.
                hitSlop={10}
                onPress={(e) => {
                  e.stopPropagation();
                  clearLocationSelection();
                }}
                style={[styles.areaClear, webPointer]}
              >
                <X color={colors.greenOnLight} size={14} />
              </Pressable>
            ) : (
              <ChevronDown color={colors.muted} size={15} strokeWidth={2} />
            )}
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("hero.search")}
          onPress={handleSearch}
          style={({ hovered, pressed }: any) => [
            styles.searchButton,
            isPhone && styles.searchButtonPhone,
            hovered && styles.searchButtonHovered,
            pressed && styles.searchButtonPressed,
            webPointer,
          ]}
        >
          <Search color={colorTokens.onBrand} size={17} strokeWidth={2.4} />
          <Text style={styles.searchLabel}>
            {t("hero.search")}
          </Text>
        </Pressable>
      </View>

      {hasActiveFilters ? (
        <View style={styles.linkRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("hero.clearFilters")}
            onPress={() => setFilters(defaultSearchFilters)}
            style={({ hovered }: any) => [
              styles.clearFiltersLink,
              hovered && styles.linkHovered,
              webPointer,
            ]}
          >
            <Text style={styles.clearFiltersText}>{t("hero.clearFilters")}</Text>
          </Pressable>
        </View>
      ) : null}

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

      <AdvancedFiltersModal
        filters={filters}
        onApply={(updated) => setFilters(updated)}
        onClose={() => setFilterModalOpen(false)}
        visible={filterModalOpen}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Elevation is declared once, shadow, no border.
  card: {
    width: "100%",
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 24,
    ...(Platform.select({
      web: { boxShadow: "0 24px 60px -20px rgba(11, 26, 23, 0.28)" },
      default: {
        shadowColor: colorTokens.ink,
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.22,
        shadowRadius: 44,
        elevation: 14,
      },
    }) as any),
  },
  cardPhone: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 18,
    borderRadius: radius.sm,
  },
  cardDocked: {
    borderRadius: 0,
    ...(Platform.select({
      web: { boxShadow: "none" },
      default: { shadowOpacity: 0, elevation: 0 },
    }) as any),
  },

  rule: {
    height: 1,
    marginTop: -1,
    marginBottom: 20,
    backgroundColor: colors.line,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  inputRowPhone: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 8,
  },

  // One fill behind the query and the area, so they read as a single control.
  group: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.soft,
    overflow: "hidden",
  },
  groupPhone: {
    flexDirection: "column",
    alignItems: "stretch",
    height: "auto",
    gap: 8,
    backgroundColor: "transparent",
    overflow: "visible",
  },
  groupDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.line,
  },

  field: {
    flex: 1,
    minWidth: 0,
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    borderRadius: radius.sm,
    backgroundColor: colors.soft,
  },
  fieldPhone: { height: 50, paddingHorizontal: 14 },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: 16,
    paddingVertical: 0,
    ...(Platform.OS === "web" ? { outlineStyle: "none" } : {}),
  } as any,
  inputPhone: { fontSize: 15 },
  clear: { padding: 4 },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -8,
  },
  filterButtonActive: {
    backgroundColor: colorTokens.brandSurface,
  },
  filterButtonHovered: {
    backgroundColor: "rgba(11, 26, 23, 0.05)",
  },
  filterBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colorTokens.brand,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  filterBadgeText: {
    color: colorTokens.onBrand,
    fontFamily: fonts.bold,
    fontSize: 10,
    lineHeight: 12,
  },

  areaButton: {
    height: 56,
    maxWidth: 210,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: radius.sm,
    backgroundColor: colors.soft,
  },
  areaButtonPhone: { height: 48, maxWidth: "100%", justifyContent: "center" },
  areaButtonActive: { backgroundColor: colors.greenLight },
  areaButtonHovered: { opacity: 0.85 },
  areaLabel: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 15,
    flexShrink: 1,
  },
  areaLabelActive: { color: colors.greenOnLight, fontFamily: fonts.semiBold },
  areaClear: { padding: 2 },

  searchButton: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 32,
    borderRadius: radius.sm,
    backgroundColor: colorTokens.brand,
  },
  searchButtonPhone: { height: 50, paddingHorizontal: 20 },
  searchButtonHovered: brandButtonState.hovered,
  searchButtonPressed: brandButtonState.pressed,
  searchLabel: {
    color: colorTokens.onBrand,
    fontFamily: fonts.bold,
    fontSize: 16,
  },

  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
  },
  clearFiltersLink: {
    alignSelf: "flex-start",
    marginTop: 16,
    paddingVertical: 2,
  },
  clearFiltersText: {
    color: colors.greenOnLight,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  linkHovered: { opacity: 0.75 },
});
