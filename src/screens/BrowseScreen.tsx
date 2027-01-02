import { ErrorBoundary, SectionErrorBoundary } from "@/components/ErrorBoundary";
import { SlowNetworkNotice } from "@/components/SlowNetworkNotice";
import { useSlowPending } from "@/hooks/useSlowPending";
import { pressedState } from "@/lib/a11yState";
import { trackSearchFilter } from "@/lib/analytics";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Car,
  List,
  MapPin,
  RotateCcw,
  Search,
  SignpostBig,
  SlidersHorizontal,
  Star,
  X,
} from "@/components/icons";
import { AppLink } from "@/components/ui";
import { AvailabilityFilter } from "@/features/property/components/AvailabilityFilter";
import { AppChrome } from "@/components/AppChrome";
import { PropertyCard } from "@/components/PropertyCard";
import { RightmoveFilterCard } from "@/components/RightmoveFilterCard";
import { ResultListingCard } from "@/components/ResultListingCard";
import { SponsorSlot } from "@/features/sponsors/SponsorSlot";
import { inlineSponsorIndex } from "@/features/sponsors/sponsors";
import { SearchFilterBar } from "@/components/SearchFilterBar";
import { SelectField } from "@/components/SelectField";
import { AppButton } from "@/components/ui";
import { SpaceGuideNotice } from "@/features/property/components/SpaceGuideNotice";
import { AdvancedFiltersModal } from "@/components/AdvancedFiltersModal";
import { PropertyResultsMap } from "@/features/property/components/PropertyResultsMap";
import { PropertySkeletonFeed } from "@/features/property/components/PropertySkeleton";
import { useAreas } from "@/features/property/hooks/useAreas";
import { fetchBrowseTotal, useBrowseFeed } from "@/features/property/hooks/useBrowseFeed";
import type { PropertyFilters } from "@/features/property/types/property";
import type { BrowseSnapshot } from "@/lib/browseSnapshot";
import {
  areaOptionsForCity,
  cityOptions as buildCityOptions,
  fallbackAreaOptionsForCity,
  resolveScope,
} from "@/features/property/utils/areaScope";
import {
  applyClientFilters,
  countActiveFilters,
  FILTER_PARAM_KEYS,
  filtersFromParams,
  filtersToParamPatch,
  filtersToParams,
  hasClientFilters,
  isFiltersModalRequested,
  isRentLikePurpose,
  resetSearchFilters,
  toApiFilters,
  typedPurposeElsewhere,
  type SearchFilters,
} from "@/features/property/utils/searchFilters";
import { useResponsive } from "@/hooks/useResponsive";
import { useSavedStore } from "@/stores/savedStore";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";
import { LiveText } from "@/components/LiveText";
import { useTranslation, formatLocalizedNumber, type TranslationKey } from "@/i18n";
import { showToast } from "@/lib/toast";
import { ModalSafeView } from "@/components/ModalSafeView";
import { safeGoBack } from "@/lib/navigation";
import { startBillboardListing, startParkingListing } from "@/lib/startListing";

/**
 * Save search and Create alert need an API to store them and send the alerts,
 * which the backend does not have yet (there is no saved-search or alert
 * endpoint). Until it does, the buttons stay hidden rather than showing a
 * "saved" toast for something nothing keeps.
 */
const SAVED_SEARCHES_ENABLED = false;

type SortKey = "newest" | "priceAsc" | "priceDesc" | "nearest" | "popular";

export function BrowseScreen({
  mode,
  location: fixedLocation,
  initialResults,
  onTotalChange,
  footer,
}: {
  mode?: "buy" | "rent" | "billboard";
  /** Pins the area filter, for the /buy/<area> and /rent/<area> landing pages. */
  location?: string;
  /** The first page as the build saw it (route loader), shown until the feed answers. */
  initialResults?: BrowseSnapshot;
  /** Called with the result count once the feed has loaded; not called while loading or after an error. */
  onTotalChange?: (total: number) => void;
  /**
   * Rendered below the results, inside the page scroll. The area landing
   * pages put their FAQ here; the browse screen itself has no opinion on it.
   */
  footer?: React.ReactNode;
}) {
  const { t, language } = useTranslation();
  const isBillboard = mode === "billboard";
  const isFocused = useIsFocused();
  const { isPhone, width, height } = useResponsive();
  const isMobile = isPhone || width < 768;
  // The mini map and cross-links sit beside the results only when the cards
  // still get a comfortable width.
  const showSidebar = width >= 1100;
  const params = useLocalSearchParams();

  // A partial area list (see useAreas) is worse than none: it would offer two
  // places and treat every other one as unknown.
  const { areas: fetchedAreas, ready: areasReady, complete: areasComplete } = useAreas();
  const areas = React.useMemo(() => (areasComplete ? fetchedAreas : []), [areasComplete, fetchedAreas]);
  const cityChoices = React.useMemo(() => {
    if (fixedLocation) return undefined;
    return buildCityOptions(areas, t("search.rightmove.allCities"));
  }, [areas, fixedLocation, t]);

  const getAreaOptionsForCity = React.useCallback(
    (city: string) => {
      if (fixedLocation) return [];
      return areasComplete
        ? areaOptionsForCity(areas, city, t("filters.allAreas"))
        : fallbackAreaOptionsForCity(city, t("filters.allAreas"));
    },
    [areas, areasComplete, fixedLocation, t]
  );

  /**
   * The URL is the only filter state. Refresh, Back and a shared link all land
   * on the same search, and nothing has to be kept in sync with anything else.
   */
  const paramKey = JSON.stringify(
    FILTER_PARAM_KEYS.map((key) => (params as Record<string, unknown>)[key] ?? "")
  );
  const filters = React.useMemo(
    () => filtersFromParams(params, { mode, fixedLocation, areas }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paramKey, mode, fixedLocation, areas]
  );
  const areaOptions = React.useMemo(() => {
    if (fixedLocation) return undefined;
    return getAreaOptionsForCity(filters.city);
  }, [fixedLocation, getAreaOptionsForCity, filters.city]);

  const locationParam = filters.area || undefined;
  const activeLocationTitle =
    (locationParam && filters.city
      ? `${locationParam}, ${filters.city}`
      : locationParam || filters.city) ||
    filters.query ||
    t("search.allBangladesh");
  const activeFilterCount = countActiveFilters(filters);

  const [isFilterModalOpen, setIsFilterModalOpen] = useState(() =>
    isFiltersModalRequested(params)
  );
  const [previewFilters, setPreviewFilters] = useState<SearchFilters | null>(null);
  const [view, setView] = useState<"list" | "map">("list");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isSearchSaved, setIsSearchSaved] = useState(false);
  const [isAlertOn, setIsAlertOn] = useState(false);

  const toggleSaved = useSavedStore((state) => state.toggleSaved);
  // Subscribing to the ids is what re-renders the hearts when one is toggled.
  const savedIds = useSavedStore((state) => state.savedIds);
  const savedSet = React.useMemo(() => new Set(savedIds.map(String)), [savedIds]);
  const isSaved = useCallback((id: string) => savedSet.has(String(id)), [savedSet]);

  const applyFilters = useCallback(
    (next: SearchFilters) => {
      trackSearchFilter({
        purpose: next.purpose,
        location: next.area || next.city || fixedLocation,
        minPrice: next.minPrice || undefined,
        maxPrice: next.maxPrice || undefined,
        beds: next.minBedrooms || next.maxBedrooms || undefined,
        propertyType: next.propertyType !== "all" ? next.propertyType : undefined,
      });
      router.setParams(filtersToParamPatch(next, { fixedLocation, current: params }));
    },
    [fixedLocation, params]
  );

  // Depends on the one fact it reads, so the memo survives unrelated param changes.
  const filtersModalRequested = isFiltersModalRequested(params);
  const closeFilterModal = useCallback(() => {
    setIsFilterModalOpen(false);
    setPreviewFilters(null);
    if (filtersModalRequested) {
      router.setParams({ filters: "", modal: "" });
    }
  }, [filtersModalRequested, setIsFilterModalOpen, setPreviewFilters]);

  const handleResetFilters = useCallback(() => {
    applyFilters(resetSearchFilters(filters, { fixedLocation }));
  }, [applyFilters, filters, fixedLocation]);

  const handleToggleSaveSearch = useCallback(() => {
    setIsSearchSaved((prev) => {
      const next = !prev;
      showToast(next ? t("search.results.searchSaved") : t("search.searchRemoved"));
      return next;
    });
  }, [t]);

  const handleToggleAlert = useCallback(() => {
    setIsAlertOn((prev) => {
      const next = !prev;
      showToast(next ? t("search.searchSaved") : t("search.searchRemoved"));
      return next;
    });
  }, [t]);

  // What the card holds before Search is pressed. Nothing reaches the URL (and
  // so the API) until then.
  const [draftFilters, setDraftFilters] = useState<SearchFilters>(filters);
  const startSearch = useCallback(
    (next: SearchFilters) => {
      const purpose = typedPurposeElsewhere(next);
      if (purpose) {
        // "flat vara" typed on Buy: open Rent with the same search. Prices for one are no use for the other.
        const elsewhere = filtersToParams({ ...next, purpose, area: next.area || fixedLocation || "", minPrice: "", maxPrice: "" });
        const search = new URLSearchParams({ ...elsewhere, searched: "1" });
        router.push(`/${purpose === "rent" ? "rent" : "buy"}?${search}` as never);
        return;
      }
      setSearchStarted(true);
      router.setParams({
        ...filtersToParamPatch(next, { fixedLocation, current: params }),
        searched: "1",
      });
    },
    [fixedLocation, params]
  );

  const apiFilters = toApiFilters(filters);

  const parsedLat = filters.lat ? Number(filters.lat) : null;
  const parsedLng = filters.lng ? Number(filters.lng) : null;
  const { scope, radiusAvailable } = React.useMemo(
    () =>
      resolveScope({
        name: filters.area,
        city: filters.city,
        lat: parsedLat,
        lng: parsedLng,
        radiusKm: filters.radius ? parseInt(filters.radius, 10) : 0,
        areas,
      }),
    [filters.area, filters.city, parsedLat, parsedLng, filters.radius, areas]
  );
  // The page opens on the search card with every listing under it, and turns
  // into the filtered results layout once a search has been made. A shared link, an area page or
  // any filter in the URL counts as a search already. Once a search has been
  // made it stays one, so Reset filters does not bounce back to the card.
  const searchedParam = [params.searched].flat()[0] === "1";
  const hasSearchedNow =
    searchedParam ||
    // One kind of listing, few enough to show at once: no search card first.
    isBillboard ||
    Boolean(fixedLocation) ||
    Boolean(filters.city) ||
    Boolean(filters.area) ||
    Boolean(filters.lat && filters.lng) ||
    Boolean(filters.query) ||
    // Not counted as a filter, but /rent?status=rented is a link to results.
    filters.availability !== "available" ||
    activeFilterCount > 0;
  const [searchStarted, setSearchStarted] = useState(false);
  if (hasSearchedNow && !searchStarted) setSearchStarted(true);
  const hasSearched = hasSearchedNow || searchStarted;
  // A place is searched by its area or district id, which only the area list can name, so wait for
  // it instead of asking by name first and again once the list arrives.
  const feedReady = (!filters.area && !filters.city) || areasReady;

  const {
    properties: apiProperties,
    total,
    loading,
    isError,
    hasMore,
    fetchingNextPage,
    loadMore,
    refresh,
  } = useBrowseFeed(apiFilters, scope, feedReady);

  // The build-time first page (see browseSnapshot), shown until the live feed
  // answers, so the exported HTML lists real listings with the real count
  // rather than a skeleton and "0 found". Only for the page as exported: with
  // filters in the URL it would show the wrong listings.
  const hasUrlFilters = FILTER_PARAM_KEYS.some((key) => {
    const value = (params as Record<string, unknown>)[key];
    return value !== undefined && value !== "";
  });
  const snapshot = loading && !hasUrlFilters ? initialResults : undefined;
  const feedLoading = loading && !snapshot;
  const feed = snapshot ? snapshot.items : apiProperties ?? [];
  const isClosedView = filters.availability === "closed";
  const isRentLike = isRentLikePurpose(filters.purpose);

  // Memoised so the sort below, and every card under it, only recompute when
  // the feed or the filters actually change rather than on each render.
  const results = React.useMemo(() => applyClientFilters(feed, filters), [feed, filters]);

  const sortedResults = React.useMemo(() => {
    const list = [...results];
    switch (sortBy) {
      case "priceAsc":
        return list.sort((a, b) => a.price - b.price);
      case "priceDesc":
        return list.sort((a, b) => b.price - a.price);
      case "newest":
        return list.sort((a, b) => {
          const timeA = new Date(a.published_at || a.created_at || 0).getTime();
          const timeB = new Date(b.published_at || b.created_at || 0).getTime();
          return timeB - timeA;
        });
      case "popular":
        return list.sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0));
      case "nearest":
      default:
        return list;
    }
  }, [results, sortBy]);

  const totalCount = hasClientFilters(filters) || isClosedView
    ? results.length
    : ((snapshot ? snapshot.total : total) ?? results.length);

  // Only a total from a load that worked: a failed feed has no total, and reporting 0 would mark
  // a page with listings noindex whenever the API is down.
  useEffect(() => {
    if (feedLoading || isError || typeof onTotalChange !== "function") return;
    onTotalChange(totalCount);
  }, [feedLoading, isError, totalCount, onTotalChange]);

  // The results line is the page's <h1>: what is listed and where, which is
  // what a search for "flat rent gulshan" should land on. Until the feed has
  // answered it names the page without a count, never "0 found".
  const headingPurpose = t(
    // A closed view counts what has already gone, so "3 properties for rent"
    // there was simply wrong: those three are not for rent.
    isClosedView
      ? isRentLike
        ? "browse.purposeRented"
        : "browse.purposeSold"
      : filters.purpose === "sale"
      ? "browse.purposeSale"
      : filters.purpose === "rent"
      ? "browse.purposeRent"
      : filters.purpose === "short-let"
      ? "browse.purposeShortLet"
      : "browse.purposeAll"
  );
  /** The Parking & garage link, or that type picked in the filters. */
  const isParking = !isBillboard && filters.propertyType === "parking";
  const headingPlace =
    (locationParam && filters.city
      ? `${locationParam}, ${filters.city}`
      : locationParam || filters.city) || t("browse.everywhere");
  const resultsHeading = isBillboard
    ? t(feedLoading || (isError && results.length === 0) ? "billboard.heading" : "billboard.headingCount", {
        count: formatLocalizedNumber(totalCount, language),
        purpose: t(isClosedView ? "billboard.purposeRented" : "billboard.purpose"),
        place: headingPlace,
      })
    : isParking && !isClosedView
    ? t(feedLoading || (isError && results.length === 0) ? "parking.heading" : "parking.headingCount", {
        count: formatLocalizedNumber(totalCount, language),
        purpose: t(filters.purpose === "sale" ? "parking.purposeSale" : "parking.purposeRent"),
        place: headingPlace,
      })
    : feedLoading
    ? t("browse.heading", { purpose: headingPurpose, place: headingPlace })
    : t(totalCount === 1 ? "browse.headingOne" : "browse.headingCount", {
        count: formatLocalizedNumber(totalCount, language),
        purpose: headingPurpose,
        place: headingPlace,
      });

  // The sheet's count has to be asked for the way the feed is: the area and
  // distance are not part of toApiFilters, they become the scope. Asking with
  // toApiFilters alone ignored the area, so picking Mohammadpur still read
  // "Show all 18 results", and the right number only flashed up as the sheet
  // closed and the feed behind it reloaded.
  const previewArea = previewFilters?.area ?? "";
  const previewCity = previewFilters?.city ?? "";
  const previewLat = previewFilters?.lat ? Number(previewFilters.lat) : null;
  const previewLng = previewFilters?.lng ? Number(previewFilters.lng) : null;
  const previewRadius = previewFilters?.radius ?? "";
  const previewScope = React.useMemo(
    () =>
      resolveScope({
        name: previewArea,
        city: previewCity,
        lat: previewLat,
        lng: previewLng,
        radiusKm: previewRadius ? parseInt(previewRadius, 10) : 0,
        areas,
      }).scope,
    [previewArea, previewCity, previewLat, previewLng, previewRadius, areas]
  );
  const previewReady = !previewArea || areasReady;
  const previewApiFilters = previewFilters ? toApiFilters(previewFilters) : null;
  const previewQuery = useQuery({
    queryKey: ["properties", "preview", previewApiFilters, previewScope],
    queryFn: () => fetchBrowseTotal(previewApiFilters as PropertyFilters, previewScope),
    enabled: Boolean(previewFilters) && isFilterModalOpen && previewReady,
  });
  const previewCount = previewFilters
    ? previewQuery.data
    : totalCount;

  const handleToggleSaved = useCallback(
    (property: (typeof results)[number] | string) => {
      void toggleSaved(property);
    },
    [toggleSaved]
  );

  const sortOptions = [
    { key: "newest", label: t("search.sort.newest") },
    { key: "priceAsc", label: t("search.sort.priceAsc") },
    { key: "priceDesc", label: t("search.sort.priceDesc") },
    { key: "nearest", label: t("search.sort.nearest") },
    { key: "popular", label: t("search.sort.popular") },
  ] as const;

  const activeSortLabel =
    sortOptions.find((o) => o.key === sortBy)?.label ?? t("search.sort.newest");

  /** "Properties for Sale in Gulshan", the line the results start under. */
  const heading = useMemo(() => {
    if (isBillboard) {
      return t("billboard.heading", {
        purpose: t(isClosedView ? "billboard.purposeRented" : "billboard.purpose"),
        place: activeLocationTitle,
      });
    }
    if (isParking && !isClosedView) {
      return t("parking.heading", {
        purpose: t(filters.purpose === "sale" ? "parking.purposeSale" : "parking.purposeRent"),
        place: activeLocationTitle,
      });
    }
    const key: TranslationKey =
      isClosedView
        ? isRentLike
          ? "search.rightmove.headingRented"
          : "search.rightmove.headingSold"
        : filters.purpose === "short-let"
        ? "search.rightmove.headingShortLet"
        : filters.purpose === "rent"
        ? "search.rightmove.headingRent"
        : filters.purpose === "sale"
        ? "search.rightmove.headingSale"
        : "search.rightmove.headingAll";
    return t(key, { location: activeLocationTitle });
  }, [filters.purpose, activeLocationTitle, isBillboard, isParking, isClosedView, isRentLike, t]);

  // Sale and rent link to each other for the same place, as the sidebar's
  // last card. Sold and holiday stays have no counterpart.
  const crossLink =
    mode === "buy" || (mode === "rent" && filters.purpose === "rent")
      ? {
          label:
            mode === "buy"
              ? t("search.results.crossLinkRent", { location: activeLocationTitle })
              : t("search.results.crossLinkBuy", { location: activeLocationTitle }),
          href: {
            pathname: mode === "buy" ? "/rent" : "/buy",
            params: {
              ...(filters.city ? { city: filters.city } : {}),
              ...(locationParam ? { location: locationParam } : {}),
            },
          },
        }
      : null;

  // ── Mobile Search Results Top App Bar ────────────────────────────────────
  const mobileTopBar = isMobile ? (
    <SafeAreaView edges={["top"]} style={styles.mobileTopBarSafe}>
      {/* This bar is dark, so the phone's clock and battery must be light here. Only while this
          screen is in front: it stays mounted under whatever is opened on top of it. */}
      {isFocused ? <StatusBar style="light" /> : null}
      <View style={styles.mobileTopBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          onPress={() => (isBillboard ? safeGoBack({ fallback: "/" }) : router.push("/"))}
          style={[styles.mobileTopBarBtn, webPointer]}
        >
          <ArrowLeft color={colorTokens.onInk} size={20} strokeWidth={2.4} />
        </Pressable>

        <View style={styles.mobileTopBarCenter}>
          <Text numberOfLines={1} style={styles.mobileTopBarTitle}>
            {activeLocationTitle}
          </Text>
        </View>

        <View style={styles.mobileTopBarActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("filters.title")}
            onPress={() => setIsFilterModalOpen(true)}
            style={[styles.mobileTopBarBtn, webPointer]}
          >
            <SlidersHorizontal color={colorTokens.onInk} size={19} strokeWidth={2} />
            {activeFilterCount > 0 ? (
              <View style={styles.filterBadgePill}>
                <Text style={styles.filterBadgeText}>
                  {formatLocalizedNumber(activeFilterCount, language)}
                </Text>
              </View>
            ) : null}
          </Pressable>

          {SAVED_SEARCHES_ENABLED ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSearchSaved ? t("search.searchRemoved") : t("search.results.saveSearch")}
            onPress={handleToggleSaveSearch}
            style={[styles.mobileTopBarBtn, webPointer]}
          >
            <Star
              color={isSearchSaved ? colorTokens.brand : colorTokens.onInk}
              fill={isSearchSaved ? colorTokens.brand : "transparent"}
              size={20}
              strokeWidth={2}
            />
          </Pressable>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  ) : undefined;

  // On phones, on the website and in the app (which runs the same map in a
  // WebView): one link to the other view, "Map" with a pin as on Rightmove's
  // phone results, "List" from the map. It sits in the results row, in the
  // page flow, so it never covers a listing card.
  const viewToggle = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={view === "list" ? t("search.results.mapView") : t("search.results.listView")}
      onPress={() => setView(view === "list" ? "map" : "list")}
      style={[styles.mobileViewLink, webPointer]}
    >
      {view === "list" ? (
        <MapPin size={17} color={colorTokens.ink} strokeWidth={2.2} />
      ) : (
        <List size={17} color={colorTokens.ink} strokeWidth={2.2} />
      )}
      <Text style={styles.mobileViewLinkText}>{view === "list" ? t("search.mapView") : t("search.listView")}</Text>
    </Pressable>
  );

  /** Save search and Create alert: by the heading on the list, over the map on the map. */
  const searchActions = (onMap: boolean) =>
    SAVED_SEARCHES_ENABLED ? (
    <View style={styles.searchActions}>
      <Pressable
        accessibilityRole="button"
        {...pressedState(isSearchSaved)}
        onPress={handleToggleSaveSearch}
        style={[styles.linkBtn, onMap && styles.mapChip, webPointer]}
      >
        <Star
          color={isSearchSaved ? colorTokens.brandText : colorTokens.ink}
          fill={isSearchSaved ? colorTokens.brand : "transparent"}
          size={16}
          strokeWidth={2}
        />
        <Text style={styles.linkBtnText}>
          {isSearchSaved ? t("search.results.searchSaved") : t("search.results.saveSearch")}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        {...pressedState(isAlertOn)}
        onPress={handleToggleAlert}
        style={[styles.linkBtn, onMap && styles.mapChip, webPointer]}
      >
        <Bell
          color={isAlertOn ? colorTokens.brandText : colorTokens.ink}
          fill={isAlertOn ? colorTokens.brand : "transparent"}
          size={16}
          strokeWidth={2}
        />
        <Text style={styles.linkBtnText}>
          {isAlertOn ? t("search.results.alertOn") : t("search.results.createAlert")}
        </Text>
      </Pressable>
    </View>
    ) : null;

  const loadMoreButton = hasMore ? (
    <View style={styles.loadMoreWrap}>
      <AppButton
        disabled={fetchingNextPage}
        label={fetchingNextPage ? t("browse.loadingMore") : t("browse.loadMore")}
        onPress={() => void loadMore()}
        style={styles.loadMoreBtn}
      />
    </View>
  ) : null;

  const feedSlow = useSlowPending(feedLoading);
  /** The person asked for less than everything on this page. */
  const isNarrowed = activeFilterCount > 0 || Boolean(filters.city || filters.area || filters.query);

  /** More than the parking type itself is chosen, so another search may still find a space. */
  const isParkingNarrowed = activeFilterCount > 1 || Boolean(filters.city || filters.area || filters.query);
  const showAllParking = () => applyFilters({ ...resetSearchFilters(filters, { fixedLocation }), propertyType: "parking" });

  const resultsBody = feedLoading ? (
    <>
      {feedSlow ? <SlowNetworkNotice onRetry={() => void refresh()} /> : null}
      <PropertySkeletonFeed />
    </>
  ) : isError && results.length === 0 ? (
    <View style={styles.centerContainer}>
      <Text style={styles.emptyTitle}>{t("browse.loadErrorTitle")}</Text>
      <Text style={styles.emptySubtitle}>{t("browse.loadErrorSubtitle")}</Text>
      <AppButton icon={RotateCcw} label={t("browse.retry")} onPress={() => void refresh()} />
    </View>
  ) : results.length > 0 ? (
    <SectionErrorBoundary>
      <View style={styles.resultsList}>
        {sortedResults.map((prop, index) => {
          const sponsorIndex = inlineSponsorIndex(index, sortedResults.length);
          return (
          <React.Fragment key={prop.id}>
          {/* One malformed listing hides itself instead of taking the list down. */}
          <ErrorBoundary fallback={null}>
            {isMobile ? (
              <PropertyCard onSave={handleToggleSaved} priority={index === 0} property={prop} saved={isSaved(prop.id)} />
            ) : (
              <ResultListingCard
                compact={width < 1000}
                onSave={handleToggleSaved}
                priority={index === 0}
                property={prop}
                saved={isSaved(prop.id)}
              />
            )}
          </ErrorBoundary>
          {sponsorIndex === null ? null : <SponsorSlot index={sponsorIndex + 1} placement="resultsInline" wide={!isMobile} />}
          </React.Fragment>
          );
        })}
        {loadMoreButton}
      </View>
    </SectionErrorBoundary>
  ) : isClosedView ? (
    <View style={styles.emptyContainer}>
      <Search color={colorTokens.brand} size={32} />
      <Text style={styles.emptyTitle}>
        {t(isRentLike ? "availability.emptyRentedTitle" : "availability.emptySoldTitle")}
      </Text>
      <Text style={styles.emptySubtitle}>
        {t(isRentLike ? "availability.emptyRentedBody" : "availability.emptySoldBody")}
      </Text>
      {/* Every closed listing in the system today is a let, so a buyer who
          lands here from the retired /sold bookmark would otherwise hit a
          dead end. One quiet link out, not a second call to action. */}
      {!isRentLike ? (
        <AppLink href="/rent?status=rented" style={styles.emptyCrossLink}>
          <Text style={styles.emptyCrossLinkText}>{t("availability.emptySoldLink")}</Text>
          <ArrowRight color={colorTokens.brandText} size={15} strokeWidth={2.2} />
        </AppLink>
      ) : null}
    </View>
  ) : isBillboard && !isNarrowed ? (
    // Nobody has listed one yet: not a filter's fault, so an invitation, not a reset.
    <View style={styles.emptyContainer}>
      <SignpostBig color={colorTokens.brandText} size={32} />
      <Text style={styles.emptyTitle}>{t("billboard.emptyTitle")}</Text>
      <Text style={styles.emptySubtitle}>{t("billboard.emptyBody")}</Text>
      <AppButton label={t("billboard.listYours")} onPress={startBillboardListing} />
    </View>
  ) : isParking ? (
    <View style={styles.emptyContainer}>
      <Car color={colorTokens.brandText} size={32} />
      <Text style={styles.emptyTitle}>{t(isParkingNarrowed ? "parking.noMatchTitle" : "parking.emptyTitle")}</Text>
      <Text style={styles.emptySubtitle}>{t("parking.emptyBody")}</Text>
      <AppButton
        label={t("parking.listYours")}
        onPress={() => startParkingListing(filters.purpose === "sale" ? "sale" : "rent")}
      />
      {isParkingNarrowed ? (
        <Pressable accessibilityRole="button" onPress={showAllParking} style={[styles.clearAllBtn, webPointer]}>
          <Text style={styles.clearAllBtnText}>{t("parking.showAll")}</Text>
        </Pressable>
      ) : null}
    </View>
  ) : (
    <View style={styles.emptyContainer}>
      <Search color={colorTokens.brand} size={32} />
      <Text style={styles.emptyTitle}>{t(isBillboard ? "billboard.noMatchTitle" : "browse.noMatchingTitle")}</Text>
      <Text style={styles.emptySubtitle}>{t(isBillboard ? "billboard.noMatchBody" : "browse.noMatchingSubtitle")}</Text>
      {isBillboard ? null : <SpaceGuideNotice filters={filters} />}
      <Pressable onPress={handleResetFilters} style={[styles.clearAllBtn, webPointer]}>
        <Text style={styles.clearAllBtnText}>{t("browse.resetAllFilters")}</Text>
      </Pressable>
    </View>
  );

  // Only listings with real coordinates get a pin, so that is what the pill counts.
  const pinnedCount = React.useMemo(
    () =>
      sortedResults.filter(
        (p) => typeof p.location_lat === "number" && typeof p.location_lng === "number"
      ).length,
    [sortedResults]
  );

  const showingPill = (
    <View style={styles.showingPill} pointerEvents="none">
      <Text style={styles.showingText}>
        {t("search.results.showingOf", {
          shown: formatLocalizedNumber(pinnedCount, language),
          total: formatLocalizedNumber(totalCount, language),
        })}
      </Text>
    </View>
  );

  // ── Search card, before any search ───────────────────────────────────────
  const landingContent = (
    <>
      <View style={[styles.landing, isMobile && styles.landingMobile]}>
      <RightmoveFilterCard
        areaOptions={areaOptions}
        cityOptions={cityChoices}
        filters={draftFilters}
        getAreaOptionsForCity={getAreaOptionsForCity}
        locationName={activeLocationTitle}
        onFilterChange={setDraftFilters}
        onOpenMoreFilters={() => setIsFilterModalOpen(true)}
        onSearch={startSearch}
        radiusAvailable={radiusAvailable}
      />
      </View>
      <Text accessibilityRole="header" aria-level={2} style={styles.landingHeading}>
        {resultsHeading}
      </Text>
      {resultsBody}
    </>
  );

  // ── Desktop ──────────────────────────────────────────────────────────────
  // One definition, rendered by both layouts. It lived only in the desktop
  // branch at first, which left the control missing on a phone — and with it
  // the only way back to the available listings.
  const availabilityRow =
    filters.purpose !== "all" ? (
      <View style={styles.availabilityRow}>
        <AvailabilityFilter
          purpose={filters.purpose}
          value={filters.availability}
          onChange={(availability) => applyFilters({ ...filters, availability })}
        />
      </View>
    ) : null;

  const desktopContent = (
    <>
      <SearchFilterBar
        areaOptions={areaOptions}
        cityOptions={cityChoices}
        filters={filters}
        locationName={activeLocationTitle}
        onFilterChange={applyFilters}
        onOpenMoreFilters={() => setIsFilterModalOpen(true)}
        radiusAvailable={radiusAvailable}
      />

      {view === "map" ? (
        <PropertyResultsMap
          activeLocation={activeLocationTitle}
          peek="bottom"
          properties={sortedResults}
          style={[styles.desktopMap, { height: Math.max(560, height - 220) }]}
        >
          <View pointerEvents="box-none" style={styles.mapTopBar}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setView("list")}
              style={[styles.linkBtn, styles.mapChip, webPointer]}
            >
              <ArrowLeft color={colorTokens.ink} size={16} strokeWidth={2.4} />
              <Text style={styles.linkBtnText}>{t("search.results.listView")}</Text>
            </Pressable>
            {showingPill}
            <View style={styles.mapTopRight}>
              {searchActions(true)}
              {activeFilterCount > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={handleResetFilters}
                  style={[styles.linkBtn, styles.mapChip, webPointer]}
                >
                  <X color={colorTokens.ink} size={16} strokeWidth={2.2} />
                  <Text style={styles.linkBtnText}>{t("search.results.clearFilters")}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </PropertyResultsMap>
      ) : (
        <>
          {/* For billboards the results line below says the same words, so the row is only its actions. */}
          {isBillboard && !SAVED_SEARCHES_ENABLED ? null : (
          <View style={styles.breadcrumbRow}>
            <View style={styles.breadcrumb}>
              <Text style={styles.breadcrumbText} numberOfLines={1}>
                {heading}
              </Text>
              <ChevronRight color={colorTokens.muted} size={15} strokeWidth={2.2} />
            </View>
            {searchActions(false)}
          </View>
          )}

          <View style={styles.columns}>
            <View style={styles.mainCol}>
              <View style={styles.toolbar}>
                <View style={styles.toolbarLeft}>
                  <LiveText accessibilityRole="header" aria-level={1} style={styles.resultCountText}>
                    {resultsHeading}
                  </LiveText>
                  {activeFilterCount > 0 ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={handleResetFilters}
                      style={[styles.resetFiltersBtn, webPointer]}
                    >
                      <Text style={styles.resetFiltersText}>{t("browse.resetFilters")}</Text>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.toolbarRight}>
                  <Text style={styles.sortLabel}>{t("search.results.sortLabel")}</Text>
                  <SelectField
                    accessibilityLabel={t("search.sort.label")}
                    value={sortBy}
                    options={sortOptions.map((o) => ({ value: o.key, label: o.label }))}
                    onChange={(val) => setSortBy(val as SortKey)}
                    style={styles.sortSelect}
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setView("map")}
                    style={({ hovered }: any) => [styles.linkBtn, hovered && styles.linkBtnHover, webPointer]}
                  >
                    <MapPin color={colorTokens.ink} size={16} strokeWidth={2.2} />
                    <Text style={styles.linkBtnText}>{t("search.results.mapView")}</Text>
                  </Pressable>
                </View>
              </View>

              {availabilityRow}

              {resultsBody}
            </View>

            {showSidebar ? (
              <View style={styles.sidebar}>
                <View style={styles.sideCard}>
                  <View style={styles.miniMap}>
                    <PropertyResultsMap
                      activeLocation={activeLocationTitle}
                      onSelectProperty={() => setView("map")}
                      peek="none"
                      properties={sortedResults}
                      style={styles.miniMapInner}
                    >
                      <View style={styles.miniMapTag} pointerEvents="none">
                        <Text style={styles.miniMapTagText}>{t("search.results.approxLocation")}</Text>
                      </View>
                    </PropertyResultsMap>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setView("map")}
                    style={({ hovered }: any) => [styles.sideLink, hovered && styles.linkBtnHover, webPointer]}
                  >
                    <MapPin color={colorTokens.ink} size={17} strokeWidth={2.2} />
                    <Text style={styles.sideLinkText}>{t("search.results.showOnMap")}</Text>
                  </Pressable>
                </View>

                {crossLink ? (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => router.push(crossLink.href as never)}
                    style={({ hovered }: any) => [styles.sideCard, styles.crossLink, hovered && styles.linkBtnHover, webPointer]}
                  >
                    <Text style={styles.crossLinkText}>{crossLink.label}</Text>
                    <ChevronRight color={colorTokens.ink} size={16} strokeWidth={2.2} />
                  </Pressable>
                ) : null}
                <SponsorSlot placement="resultsSide" />
              </View>
            ) : null}
          </View>
        </>
      )}
    </>
  );

  // ── Phone ────────────────────────────────────────────────────────────────
  const mobileContent = (
    <>
      {/* The page's heading on its own line (Rightmove's "Properties For Sale
          in M6"). It carries the count, so the row under it is sort and Map only. */}
      {/* Three lines: the count is only here, and in Bangla it comes after the place. */}
      <LiveText accessibilityRole="header" aria-level={1} numberOfLines={3} style={styles.mobileHeading}>
        {resultsHeading}
      </LiveText>

      <View style={styles.mobileSubHeader}>
        {view === "list" ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t("search.sort.label")}: ${activeSortLabel}`}
            onPress={() => setIsSortMenuOpen(true)}
            style={[styles.mobileSortBtn, webPointer]}
          >
            <Text numberOfLines={1} style={styles.mobileSortBtnText}>
              {activeSortLabel}
            </Text>
            <ChevronDown color={colorTokens.ink} size={16} strokeWidth={2.2} />
          </Pressable>
        ) : null}
        <View style={styles.mobileSubHeaderEnd}>{viewToggle}</View>
      </View>

      {availabilityRow}

      {view === "map" ? (
        <PropertyResultsMap
          activeLocation={activeLocationTitle}
          peek="carousel"
          properties={sortedResults}
          // The map fills the screen between the results row and the bottom tabs.
          style={[styles.mobileMap, { height: Math.max(420, height - 190) }]}
        >
          <View pointerEvents="box-none" style={styles.mobileMapTop}>
            {showingPill}
          </View>
        </PropertyResultsMap>
      ) : (
        resultsBody
      )}
    </>
  );

  return (
    <AppChrome
      active={isBillboard ? "billboards" : isParking && mode === "rent" ? "parking" : mode === "rent" && filters.purpose === "short-let" ? "holiday" : mode || "buy"}
      customTopBar={mobileTopBar}
    >
      <View style={[styles.container, isMobile && styles.containerMobile]}>
        {!hasSearched ? landingContent : isMobile ? mobileContent : desktopContent}

        <AdvancedFiltersModal
          areaOptions={areaOptions}
          cityOptions={cityChoices}
          filters={hasSearched ? filters : draftFilters}
          fixedLocation={fixedLocation}
          getAreaOptionsForCity={getAreaOptionsForCity}
          onApply={hasSearched ? applyFilters : startSearch}
          onClose={closeFilterModal}
          onPreviewCount={setPreviewFilters}
          resultCount={previewCount}
          showLocation
          visible={isFilterModalOpen}
        />

        {footer}
      </View>

      {/* ── Mobile: Sort Dropdown Sheet Modal ────────────────────────────── */}
      <Modal
        animationType="fade"
        transparent
        visible={isSortMenuOpen}
        onRequestClose={() => setIsSortMenuOpen(false)}
      >
        <ModalSafeView as={Pressable} style={styles.modalOverlay} onPress={() => setIsSortMenuOpen(false)}>
          <View style={styles.sortModalSheet} onStartShouldSetResponder={() => true}>
            <View style={styles.sortModalHeader}>
              <Text style={styles.sortModalTitle}>{t("search.sort.label")}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("common.close")}
                onPress={() => setIsSortMenuOpen(false)}
                style={webPointer}
              >
                <X size={18} color={colorTokens.muted} />
              </Pressable>
            </View>
            <View style={styles.sortOptionsList}>
              {sortOptions.map((opt) => {
                const isSelected = sortBy === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => {
                      setSortBy(opt.key);
                      setIsSortMenuOpen(false);
                    }}
                    style={[styles.sortOptionItem, isSelected && styles.sortOptionItemActive, webPointer]}
                  >
                    <Text style={[styles.sortOptionText, isSelected && styles.sortOptionTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ModalSafeView>
      </Modal>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  availabilityRow: {
    flexDirection: "row",
    marginBottom: 14,
  },
  emptyCrossLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    minHeight: 44,
    paddingHorizontal: 4,
  },
  emptyCrossLinkText: {
    color: colorTokens.brandText,
    fontFamily: fonts.semiBold,
    fontSize: 14.5,
    lineHeight: 22,
  },
  landing: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    paddingTop: 8,
    paddingBottom: 24,
  },
  landingHeading: {
    color: colorTokens.ink,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 28,
    paddingBottom: 12,
  },
  landingMobile: {
    maxWidth: "100%",
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  container: {
    width: "100%",
    paddingTop: 16,
    paddingBottom: 40,
    gap: 14,
  },
  containerMobile: {
    paddingTop: 0,
    paddingBottom: 80,
    gap: 8,
  },

  /* ── Mobile Top App Bar (ink, like the desktop filter bar) ─────────────── */
  mobileTopBarSafe: {
    backgroundColor: colorTokens.ink,
  },
  mobileTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    height: 56,
    backgroundColor: colorTokens.ink,
  },
  mobileTopBarBtn: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    position: "relative",
  },
  mobileTopBarCenter: {
    flex: 1,
    paddingHorizontal: 6,
    justifyContent: "center",
  },
  mobileTopBarTitle: {
    color: colorTokens.onInk,
    fontFamily: fonts.headingBold,
    fontSize: 17,
  },
  mobileTopBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  filterBadgePill: {
    position: "absolute",
    top: 3,
    right: 2,
    minWidth: 17,
    height: 17,
    borderRadius: radius.pill,
    backgroundColor: colorTokens.brand,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  filterBadgeText: {
    color: colorTokens.onBrand,
    fontFamily: fonts.bold,
    fontSize: 10,
  },

  /* ── Mobile Sub-Header ──────────────────────────────────────────────────── */
  mobileSubHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colorTokens.divider,
  },
  // The Map/List switch stays at the right edge, also on the map where there is no sort.
  mobileSubHeaderEnd: {
    marginLeft: "auto",
    paddingLeft: 8,
  },
  mobileHeading: {
    color: colorTokens.ink,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    paddingTop: 10,
    paddingHorizontal: 4,
  },
  mobileViewLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: layout.touchTarget,
    paddingHorizontal: 4,
  },
  mobileViewLinkText: { color: colorTokens.ink, fontFamily: fonts.semiBold, fontSize: 14 },
  mobileSortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: layout.touchTarget,
    paddingHorizontal: 4,
    flexShrink: 1,
  },
  mobileSortBtnText: {
    flexShrink: 1,
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  mobileMap: {
    borderRadius: 0,
    marginHorizontal: -14,
    width: "auto",
  },
  mobileMapTop: {
    position: "absolute",
    top: 12,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 10,
  },

  /* ── Desktop: heading row ──────────────────────────────────────────────── */
  breadcrumbRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colorTokens.divider,
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 1,
  },
  breadcrumbText: {
    color: colorTokens.ink,
    fontFamily: fonts.headingBold,
    fontSize: 19,
    flexShrink: 1,
  },
  searchActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
  },
  linkBtnHover: {
    backgroundColor: colorTokens.surfaceSunken,
  },
  linkBtnText: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  mapChip: {
    backgroundColor: colorTokens.surface,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  /* ── Desktop: two columns ──────────────────────────────────────────────── */
  columns: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 24,
  },
  mainCol: {
    flex: 1,
    minWidth: 0,
    gap: 14,
  },
  sidebar: {
    width: 300,
    gap: 14,
    paddingTop: 54,
  },
  sideCard: {
    backgroundColor: colorTokens.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "#DDE3E1",
    overflow: "hidden",
  },
  miniMap: {
    height: 190,
  },
  miniMapInner: {
    height: 190,
    borderRadius: 0,
  },
  miniMapTag: {
    position: "absolute",
    top: 10,
    left: 10,
    zIndex: 20,
    backgroundColor: colorTokens.surface,
    borderRadius: radius.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  miniMapTagText: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 12,
  },
  sideLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
  },
  sideLinkText: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  crossLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  crossLinkText: {
    flex: 1,
    color: colorTokens.ink,
    fontFamily: fonts.medium,
    fontSize: 14,
  },

  /* ── Desktop: results toolbar ──────────────────────────────────────────── */
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  toolbarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flexShrink: 1,
  },
  toolbarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  resultCountText: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    fontWeight: "600",
  },
  resetFiltersBtn: {
    paddingVertical: 2,
  },
  resetFiltersText: {
    color: colorTokens.brandText,
    fontFamily: fonts.semiBold,
    fontSize: 13,
    fontWeight: "600",
  },
  sortLabel: {
    color: colorTokens.muted,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  sortSelect: {
    width: 190,
  },

  /* ── Desktop: map view ─────────────────────────────────────────────────── */
  desktopMap: {
    borderRadius: radius.md,
  },
  mapTopBar: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    zIndex: 20,
  },
  mapTopRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  showingPill: {
    backgroundColor: colorTokens.surface,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 9,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  showingText: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 13,
  },

  /* ── Results list ──────────────────────────────────────────────────────── */
  resultsList: {
    gap: 18,
  },
  loadMoreWrap: {
    alignItems: "center",
    paddingTop: 6,
  },
  loadMoreBtn: {
    minWidth: 180,
  },

  /* ── Mobile List | Map switch (in the results row) ─────────────────────── */

  /* ── Sort Modal Sheet ──────────────────────────────────────────────────── */
  modalOverlay: {
    flex: 1,
    backgroundColor: colorTokens.overlay,
    justifyContent: "flex-end",
  },
  sortModalSheet: {
    backgroundColor: colorTokens.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingTop: 16,
    paddingBottom: 32,
    paddingHorizontal: 20,
    gap: 12,
  },
  sortModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colorTokens.divider,
  },
  sortModalTitle: {
    color: colorTokens.ink,
    fontFamily: fonts.headingBold,
    fontSize: 17,
  },
  sortOptionsList: {
    gap: 4,
  },
  sortOptionItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
  },
  sortOptionItemActive: {
    backgroundColor: colorTokens.brandSurface,
  },
  sortOptionText: {
    color: colorTokens.body,
    fontFamily: fonts.medium,
    fontSize: 15,
  },
  sortOptionTextActive: {
    color: colorTokens.brandText,
    fontFamily: fonts.bold,
  },

  /* ── Center / Empty States ─────────────────────────────────────────────── */
  centerContainer: {
    minHeight: 320,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  emptyContainer: {
    minHeight: 340,
    backgroundColor: colorTokens.surface,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: colorTokens.divider,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 10,
  },
  emptyTitle: {
    color: colorTokens.ink,
    fontFamily: fonts.headingBold,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  emptySubtitle: {
    color: colorTokens.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: "center",
    maxWidth: 420,
    lineHeight: 20,
  },
  clearAllBtn: {
    marginTop: 8,
    backgroundColor: colorTokens.brand,
    borderRadius: radius.pill,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  clearAllBtnText: {
    color: colorTokens.onBrand,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    fontWeight: "600",
  },
});
