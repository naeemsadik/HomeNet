import { USE_NATIVE_DRIVER } from "@/lib/animation";
import React, { useState, useEffect } from "react";
import {
  Pressable,
  Platform,
  Text,
  TextInput,
  View,
  ScrollView,
  FlatList,
  Animated,
} from "react-native";
import {
  MapPin,
  Search,
  ChevronRight,
  ChevronLeft,
  X,
  Check,
  Building,
} from "@/components/icons";
import { colorTokens, colors, webPointer } from "@/theme";
import { OverlayModal } from "@/components/OverlayModal";
import { useAreaPicker } from "@/hooks/useAreaPicker";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useWindowSize } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import { areaDisplayLabel, areaDisplayName } from "@/lib/allAreas";
import { inferAreaCity, resolveAreaFromGooglePlace, type GeoPoint } from "@/lib/areaMatcher";
import { fetchGooglePlaceSuggestions, type PlaceAutocompleteItem } from "@/services/googlePlaces";
import type { Area } from "@/types/api";
import { styles } from "./AreaPicker.styles";
import { ModalSafeView } from "@/components/ModalSafeView";

export interface AreaLocationSelection {
  city: string | null;
  area: Area | null;
  areaName?: string | null;
  coordinates?: GeoPoint | null;
  path: Area[];
}

export interface AreaPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (area: Area | null, path: Area[]) => void;
  selectedArea: Area | null;
  initialCity?: string;
  /** Enables city-wide selection ("Search all in <City>") in browse/search flows. */
  allowCitySelection?: boolean;
  /** Enables Google Places Autocomplete suggestions inside the modal on web. */
  enableGooglePlaces?: boolean;
  /** Structured callback carrying city, resolved sub-area, and coordinates. */
  onSelectLocation?: (selection: AreaLocationSelection) => void;
  /** False hides "Clear selected", where the caller keeps an area once it has one. */
  clearable?: boolean;
}

// ─── Skeleton Loading Placeholder ──────────────────────────────────────────

function AreaSkeleton() {
  const [pulseAnim] = useState(new Animated.Value(0.4));

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.9,
          duration: 800,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Animated.View
          key={i}
          style={[styles.skeletonItem, { opacity: pulseAnim }]}
        >
          <View style={styles.skeletonIcon} />
          <View style={styles.skeletonTextWrap}>
            <View style={styles.skeletonLineLong} />
            <View style={styles.skeletonLineShort} />
          </View>
          <View style={styles.skeletonArrow} />
        </Animated.View>
      ))}
    </View>
  );
}

// ─── Main Area Picker Component ────────────────────────────────────────────

export function AreaPicker({
  visible,
  onClose,
  onSelect,
  selectedArea,
  initialCity,
  allowCitySelection = false,
  enableGooglePlaces = false,
  onSelectLocation,
  clearable = true,
}: AreaPickerProps) {
  const { t, language } = useTranslation();
  const { width } = useWindowSize();
  const isPhone = width <= 600;

  const {
    areas,
    allAreas,
    loading,
    error,
    navPath,
    selectedCity,
    availableCities,
    searchQuery,
    setSearchQuery,
    isSearching,
    drillDown,
    drillUp,
    navigateToBreadcrumb,
    resetNav,
    selectCity,
  } = useAreaPicker({ initialCity, enabled: visible });

  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [googleSuggestions, setGoogleSuggestions] = useState<PlaceAutocompleteItem[]>([]);
  const [ambiguousState, setAmbiguousState] = useState<{ contextKey: string; items: Area[] }>({
    contextKey: "",
    items: [],
  });
  const debouncedPlacesQuery = useDebouncedValue(searchQuery.trim(), 250);
  const flatListRef = React.useRef<FlatList>(null);
  const touchStartY = React.useRef(0);
  const areasById = React.useMemo(() => new Map(allAreas.map((a) => [a.id, a])), [allAreas]);
  const pickerContextKey = `${visible}|${selectedCity ?? ""}|${searchQuery}`;
  const ambiguousCandidates =
    ambiguousState.contextKey === pickerContextKey ? ambiguousState.items : [];

  useEffect(() => {
    if (!visible || !enableGooglePlaces || Platform.OS !== "web" || debouncedPlacesQuery.length < 2) {
      return;
    }
    let active = true;
    void fetchGooglePlaceSuggestions(debouncedPlacesQuery, selectedCity).then((items) => {
      if (active) setGoogleSuggestions(items);
    });
    return () => {
      active = false;
    };
  }, [visible, enableGooglePlaces, debouncedPlacesQuery, selectedCity]);
  const visibleGoogleSuggestions =
    visible && enableGooglePlaces && Platform.OS === "web" && debouncedPlacesQuery.length >= 2
      ? googleSuggestions
      : [];

  // Helper to construct the full path list for a selected area
  const getPathForArea = (area: Area): Area[] => {
    // If we have an active navigation drill down
    if (navPath.length > 0) {
      const lastInPath = navPath[navPath.length - 1];
      if (area.id === lastInPath.id) {
        return navPath;
      }
      if (area.parent_area_id === lastInPath.id) {
        return [...navPath, area];
      }
    }
    
    return [area];
  };

  // Handle final selection of an area
  const handleSelectArea = (area: Area) => {
    const fullPath = getPathForArea(area);
    const resolvedCity = inferAreaCity(area, areasById) ?? selectedCity ?? null;
    const coords =
      area.center_lat != null && area.center_lng != null
        ? { lat: area.center_lat, lng: area.center_lng }
        : null;
    onSelect(area, fullPath);
    onSelectLocation?.({
      city: resolvedCity,
      area,
      areaName: area.name,
      coordinates: coords,
      path: fullPath,
    });
    onClose();
  };

  // Clear current selection completely
  const handleClearSelection = () => {
    onSelect(null, []);
    onSelectLocation?.({ city: null, area: null, areaName: null, coordinates: null, path: [] });
    onClose();
  };

  // Select the current path hierarchy level as a whole (e.g. Select entire City or Zone)
  const handleSelectCurrentLevel = () => {
    if (navPath.length > 0) {
      handleSelectArea(navPath[navPath.length - 1]);
    } else if (allowCitySelection && selectedCity) {
      onSelect(null, []);
      onSelectLocation?.({
        city: selectedCity,
        area: null,
        areaName: null,
        coordinates: null,
        path: [],
      });
      onClose();
    } else {
      handleClearSelection();
    }
  };

  const handleSelectGooglePlace = async (suggestion: PlaceAutocompleteItem) => {
    const place = await suggestion.resolvePlace();
    if (!place) return;
    const { parsed, resolution } = resolveAreaFromGooglePlace(place, allAreas);
    if (resolution.matchType === "ambiguous" && resolution.candidates.length > 0) {
      setAmbiguousState({ contextKey: pickerContextKey, items: resolution.candidates });
      return;
    }
    const city = resolution.city ?? parsed.city ?? selectedCity ?? null;
    if (resolution.matchedArea) {
      const matched = resolution.matchedArea;
      onSelect(matched, [matched]);
      onSelectLocation?.({
        city: inferAreaCity(matched, areasById) ?? city,
        area: matched,
        areaName: matched.name,
        coordinates: resolution.coordinates,
        path: [matched],
      });
      onClose();
      return;
    }
    onSelect(null, []);
    onSelectLocation?.({
      city,
      area: null,
      areaName: parsed.subArea ?? suggestion.primaryText,
      coordinates: resolution.coordinates,
      path: [],
    });
    onClose();
  };

  // Reset focus index when items list changes or modal visibility changes
  // (adjusted while rendering, which avoids an effect and a second render pass).
  const [focusKey, setFocusKey] = useState({ areas, visible });
  if (focusKey.areas !== areas || focusKey.visible !== visible) {
    setFocusKey({ areas, visible });
    setFocusedIndex(-1);
  }

  // Scroll to focused item on keyboard navigation
  useEffect(() => {
    if (focusedIndex >= 0 && flatListRef.current) {
      try {
        flatListRef.current.scrollToIndex({
          index: focusedIndex,
          animated: true,
          viewPosition: 0.5,
        });
      } catch {
        // Safe catch for cases where the FlatList is not fully rendered
      }
    }
  }, [focusedIndex]);

  // The key handler below must always call the latest selection logic without
  // re-binding the window listener on every render.
  const handleSelectAreaRef = React.useRef(handleSelectArea);
  useEffect(() => {
    handleSelectAreaRef.current = handleSelectArea;
  });

  // Web keyboard event listener
  useEffect(() => {
    if (Platform.OS !== "web" || !visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((prev) => (areas.length > 0 ? (prev + 1) % areas.length : -1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex((prev) => (areas.length > 0 ? (prev - 1 + areas.length) % areas.length : -1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < areas.length) {
          const selectedItem = areas[focusedIndex];
          const isLeaf = (selectedItem._count?.children ?? 0) === 0;
          if (isLeaf) {
            handleSelectAreaRef.current(selectedItem);
          } else {
            drillDown(selectedItem);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, areas, focusedIndex, onClose, drillDown]);

  // Touch Swipe-down to close on mobile
  const handleTouchStart = (e: any) => {
    if (isPhone) {
      touchStartY.current = e.nativeEvent.pageY;
    }
  };

  const handleTouchEnd = (e: any) => {
    if (isPhone) {
      const deltaY = e.nativeEvent.pageY - touchStartY.current;
      if (deltaY > 60) {
        onClose();
      }
    }
  };

  return (
    <OverlayModal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <ModalSafeView style={[styles.modalOverlay, !isPhone && styles.modalOverlayDesktop]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("areaPicker.close")}
          style={styles.backdropPressable}
          onPress={onClose}
        />
        
        <View 
          style={[styles.sheetContent, isPhone ? styles.sheetPhone : styles.sheetTablet]}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Swipe drag handle on mobile */}
          {isPhone ? (
            <View style={styles.dragHandleContainer}>
              <View style={styles.dragHandle} />
            </View>
          ) : null}
          
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.headerIconCircle}>
                <MapPin size={16} color={colorTokens.brandText} strokeWidth={2.2} />
              </View>
              <Text style={styles.headerTitle}>{t("areaPicker.title")}</Text>
            </View>
            <View style={styles.headerActions}>
              {selectedArea && clearable ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={handleClearSelection}
                  style={[styles.clearSelectBtn, webPointer]}
                >
                  <Text style={styles.clearSelectText}>{t("areaPicker.clearSelected")}</Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                onPress={onClose}
                style={[styles.closeButton, webPointer]}
                accessibilityLabel={t("areaPicker.close")}
              >
                <X size={17} color={colorTokens.muted} strokeWidth={2} />
              </Pressable>
            </View>
          </View>

          {/* City Selection Chips */}
          <View style={styles.chipsSection}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsScroll}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => selectCity(null)}
                style={[
                  styles.chip,
                  selectedCity === null && styles.chipActive,
                  webPointer,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedCity === null && styles.chipTextActive,
                  ]}
                >
                  {t("areaPicker.allCities")}
                </Text>
              </Pressable>

              {availableCities.map((city) => {
                const isActive = selectedCity === city;
                return (
                  <Pressable
                    accessibilityRole="button"
                    key={city}
                    onPress={() => selectCity(city)}
                    style={[
                      styles.chip,
                      isActive && styles.chipActive,
                      webPointer,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isActive && styles.chipTextActive,
                      ]}
                    >
                      {city}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Search Section */}
          <View style={styles.searchSection}>
            <View style={styles.searchContainer}>
              <Search size={18} color={colors.muted} style={styles.searchIcon} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t("areaPicker.searchPlaceholder")}
                placeholderTextColor={colorTokens.subtle}
                style={styles.searchInput}
                maxLength={100}
                autoCorrect={false}
                clearButtonMode="while-editing"
                // Typing is the fastest way through 33 areas on a keyboard. On a
                // phone an autofocus would open the keyboard over the list.
                autoFocus={Platform.OS === "web" && !isPhone}
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setSearchQuery("")}
                  accessibilityLabel={t("areaPicker.clearSearch")}
                  style={[styles.clearSearchBtn, webPointer]}
                >
                  <X size={16} color={colors.muted} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Breadcrumbs Navigation Stack */}
          {navPath.length > 0 || selectedCity ? (
            <View style={styles.breadcrumbBar}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.breadcrumbScroll}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={resetNav}
                  style={[styles.breadcrumbBtn, webPointer]}
                >
                  <Text style={styles.breadcrumbTextHome}>{t("areaPicker.root")}</Text>
                </Pressable>

                {selectedCity ? (
                  <>
                    <ChevronRight size={12} color={colors.muted} style={styles.breadDivider} />
                    <Pressable
                      accessibilityRole="button"
                      onPress={resetNav}
                      style={[styles.breadcrumbBtn, webPointer]}
                    >
                      <Text style={styles.breadcrumbText}>{selectedCity}</Text>
                    </Pressable>
                  </>
                ) : null}

                {navPath.map((item, index) => (
                  <React.Fragment key={item.id}>
                    <ChevronRight size={12} color={colors.muted} style={styles.breadDivider} />
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => navigateToBreadcrumb(index)}
                      disabled={index === navPath.length - 1}
                      style={[
                        styles.breadcrumbBtn,
                        index === navPath.length - 1 && styles.breadcrumbBtnDisabled,
                        webPointer,
                      ]}
                    >
                      <Text
                        style={[
                          styles.breadcrumbText,
                          index === navPath.length - 1 && styles.breadcrumbTextActive,
                        ]}
                      >
                        {areaDisplayName(item, language)}
                      </Text>
                    </Pressable>
                  </React.Fragment>
                ))}
              </ScrollView>

              {navPath.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={drillUp}
                  style={[styles.backStepBtn, webPointer]}
                >
                  <ChevronLeft size={16} color={colors.green} />
                  <Text style={styles.backStepText}>{t("areaPicker.back")}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* Current Selection / Action Banner */}
          {(navPath.length > 0 || (allowCitySelection && selectedCity)) && !searchQuery ? (
            <View style={styles.selectionBanner}>
              <Text style={styles.selectionBannerLabel}>
                {navPath.length > 0 ? t("areaPicker.currentLevel") : t("areaPicker.searchCityAll")}{" "}
                <Text style={styles.selectionBannerValue}>
                  {navPath.length > 0
                    ? areaDisplayName(navPath[navPath.length - 1], language)
                    : selectedCity}
                </Text>
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={handleSelectCurrentLevel}
                style={[styles.selectionBannerBtn, webPointer]}
              >
                <Check size={14} color={colorTokens.onBrand} />
                <Text style={styles.selectionBannerBtnText}>
                  {navPath.length > 0
                    ? t("areaPicker.confirmThisLevel")
                    : t("areaPicker.selectCityName", { city: selectedCity ?? "" })}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Main List */}
          <View style={styles.listContainer}>
            {loading ? (
              <AreaSkeleton />
            ) : error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={resetNav}
                  style={[styles.retryButton, webPointer]}
                >
                  <Text style={styles.retryButtonText}>{t("areaPicker.goToRoot")}</Text>
                </Pressable>
              </View>
            ) : areas.length === 0 && visibleGoogleSuggestions.length === 0 && ambiguousCandidates.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Building size={40} color={colors.line} style={styles.emptyIcon} />
                <Text style={styles.emptyTitle}>
                  {isSearching ? t("areaPicker.noMatches") : t("areaPicker.noLocationsFound")}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {t("areaPicker.emptySubtitle")}
                </Text>
              </View>
            ) : (
              <FlatList
                ref={flatListRef}
                data={areas}
                keyExtractor={(item) => item.id}
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={7}
                showsVerticalScrollIndicator={true}
                contentContainerStyle={{ paddingBottom: 32 }}
                ListFooterComponent={
                  <>
                    {ambiguousCandidates.length > 0 ? (
                      <View style={styles.ambiguousBox}>
                        <Text style={styles.ambiguousTitle}>{t("areaPicker.disambiguateTitle")}</Text>
                        {ambiguousCandidates.map((cand) => (
                          <Pressable
                            key={`ambig-${cand.id}`}
                            accessibilityRole="button"
                            onPress={() => handleSelectArea(cand)}
                            style={[styles.areaRow, webPointer]}
                          >
                            <View style={styles.areaTextContainer}>
                              <Text style={styles.areaName}>{areaDisplayLabel(cand, areasById, language)}</Text>
                              <Text style={styles.areaCity}>
                                {inferAreaCity(cand, areasById) || t("areaPicker.areaFallback")}
                              </Text>
                            </View>
                            <ChevronRight size={16} color={colorTokens.muted} />
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                    {visibleGoogleSuggestions.length > 0 ? (
                      <View style={styles.googleSection}>
                        <Text style={styles.googleSectionLabel}>{t("areaPicker.googleSuggestions")}</Text>
                        {visibleGoogleSuggestions.map((item) => (
                          <Pressable
                            key={item.id}
                            accessibilityRole="button"
                            onPress={() => void handleSelectGooglePlace(item)}
                            style={({ pressed }) => [styles.areaRow, webPointer, pressed && { opacity: 0.8 }]}
                          >
                            <View style={styles.pinCircle}>
                              <MapPin size={15} color={colorTokens.brandText} strokeWidth={2} />
                            </View>
                            <View style={styles.areaTextContainer}>
                              <Text style={styles.areaName}>{item.primaryText}</Text>
                              <Text style={styles.areaCity}>{item.secondaryText}</Text>
                            </View>
                            <ChevronRight size={16} color={colorTokens.muted} />
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                  </>
                }
                onScrollToIndexFailed={(info) => {
                  flatListRef.current?.scrollToOffset({
                    offset: info.highestMeasuredFrameIndex * info.averageItemLength,
                    animated: false,
                  });
                }}
                renderItem={({ item, index }) => {
                  const isSelected = selectedArea?.id === item.id;
                  const isKeyboardFocused = index === focusedIndex;
                  const isLeaf = (item._count?.children ?? 0) === 0;

                  return (
                    <View 
                      style={[
                        styles.areaRow, 
                        isSelected && styles.areaRowSelected,
                        isKeyboardFocused && styles.areaRowFocused,
                      ]}
                    >
                      {/* Left: Tapping name/row selects it if leaf, or drills down if parent */}
                      <Pressable
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          styles.areaInfoPressable,
                          webPointer,
                          pressed && { opacity: 0.8 },
                        ]}
                        onPress={() => {
                          if (searchQuery || isLeaf) {
                            // Leaf node or search result: direct select
                            handleSelectArea(item);
                          } else {
                            // Non-leaf node: drill down
                            drillDown(item);
                          }
                        }}
                      >
                        <View style={[styles.pinCircle, isSelected && styles.pinCircleSelected]}>
                          <MapPin
                            size={15}
                            color={isSelected ? colorTokens.brandText : colorTokens.muted}
                            strokeWidth={isSelected ? 2.2 : 1.8}
                          />
                        </View>
                        <View style={styles.areaTextContainer}>
                          <Text
                            style={[
                              styles.areaName,
                              isSelected && styles.areaNameSelected,
                            ]}
                          >
                            {isSearching ? areaDisplayLabel(item, areasById, language) : areaDisplayName(item, language)}
                          </Text>
                          <Text style={styles.areaCity}>
                            {inferAreaCity(item, areasById) || t("areaPicker.areaFallback")}
                          </Text>
                        </View>
                      </Pressable>

                      {/* Right: Actions */}
                      <View style={styles.actionCol}>
                        {/* If it is a parent node, offer a direct select button */}
                        {!isLeaf ? (
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => handleSelectArea(item)}
                            style={({ pressed }) => [
                              styles.directSelectBtn,
                              isSelected && styles.directSelectBtnActive,
                              webPointer,
                              pressed && { opacity: 0.8 },
                            ]}
                            accessibilityLabel={t("areaPicker.selectArea", { name: areaDisplayLabel(item, areasById, language) })}
                          >
                            {isSelected ? (
                              <Check size={13} color={colorTokens.onBrand} strokeWidth={2.5} />
                            ) : (
                              <Text style={styles.directSelectText}>{t("areaPicker.select")}</Text>
                            )}
                          </Pressable>
                        ) : isSelected ? (
                          <View style={styles.selectedCheckBadge}>
                            <Check size={13} color={colorTokens.brandText} strokeWidth={2.5} />
                          </View>
                        ) : null}

                        {/* Drill Down arrow (if parent and not searching) */}
                        {!isLeaf && !searchQuery ? (
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => drillDown(item)}
                            style={({ pressed }) => [
                              styles.drillBtn,
                              webPointer,
                              pressed && { opacity: 0.7 },
                            ]}
                            accessibilityLabel={`View child locations in ${areaDisplayName(item, language)}`}
                          >
                            <ChevronRight size={16} color={colorTokens.muted} />
                          </Pressable>
                        ) : null}
                      </View>
                    </View>
                  );
                }}
              />
            )}
          </View>

        </View>
      </ModalSafeView>
    </OverlayModal>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────
