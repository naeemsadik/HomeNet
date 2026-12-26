import { detailAvailability } from "../utils/detailAvailability";
import { SlowNetworkNotice } from "@/components/SlowNetworkNotice";
import { callPhone } from "@/lib/phone";
import { SafeImage } from "@/components/SafeImage";
import { useSlowPending } from "@/hooks/useSlowPending";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { safeGoBack, withReturnTo } from "@/lib/navigation";
import Head from "expo-router/head";
import { ArrowLeft, Bath, BedDouble, Building2, Calendar, Camera, Check, ChevronLeft, ChevronRight, Flag, Heart, MapPin, Maximize2, Phone, RotateCcw, Share2, ShieldCheck, TrendingUp, UserRound } from "@/components/icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { openExternalUrl } from "@/lib/safeUrl";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { AppChrome } from "@/components/AppChrome";
import { JsonLd } from "@/components/JsonLd";
import { PageMeta } from "@/components/PageMeta";
import { displaySubtype } from "../constants/holidayStay";
import {  isHolidayStayType } from "../utils/listingType";
import { localizedListingTypeName } from "../utils/typeName";
import { breadcrumbSchema, listingCrumbs, listingSchema } from "@/lib/schema";
import { AppLink } from "@/components/ui";
import { useResponsive } from "@/hooks/useResponsive";
import { notify } from "@/lib/alert";
import { listingMetaDescription, listingMetaTitle, listingShareImage } from "@/lib/listingMeta";
import { shareLink } from "@/lib/share";
import { cdnImage } from "@/lib/cloudinaryImage";
import { colorTokens, webPointer } from "@/theme";
import { type PropertyDetail, usePropertyDetail, useSimilarProperties } from "../hooks/usePropertyDetail";
import { useSavedStore } from "@/stores/savedStore";
import { useAuthStore } from "@/stores/authStore";
import { hasPermission } from "@/lib/permissions";
import { listingKeyFromSegment, listingPath, opensOnMessPage, propertyPath, samePath } from "@/lib/listingPath";
import { toApiError } from "@/services/apiClient";
import { styles } from "./PropertyDetailScreen.styles";
import { AdminPropertyCommandDeck } from "../components/AdminPropertyCommandDeck";
import { BookVisitModal } from "../components/BookVisitModal";
import { ReportListingModal } from "../components/ReportListingModal";
import { PropertyVideos } from "../components/PropertyVideos";
import { PropertyLightbox } from "../components/PropertyLightbox";
import { PropertyLocationSection, type NearbyPlace } from "../components/PropertyLocationSection";
import { mapSearchQuery } from "../utils/mapQuery";
import { WhatsAppIcon } from "../components/WhatsAppIcon";
import { contactPhone, listerDisplay, whatsappUrl } from "../utils/lister";
import { NoTranslateText } from "@/components/NoTranslateText";
import { trackContactOwner, trackPropertyView } from "@/lib/analytics";
import { BILLBOARDS_ENABLED } from "@/lib/features";
import { BILLBOARD_SUBTYPE, isBillboardListing, showsVerified } from "@/features/billboard/billboard";
import { billboardCardText } from "@/features/billboard/billboardText";
import { BillboardFacts } from "@/features/billboard/components/BillboardFacts";

import {
  effectiveListingStatus,
  useTranslation,
  translateAmenity,
  translatePropertyType,
  formatLocalizedNumber,
  isPriceOnRequest,
  priceOnRequestLabel,
  translateAreaUnit,
} from "@/i18n";
import { listingCover, listingPhotos, listingVideos } from "@/features/property/utils/listingMedia";
import { webImageProps } from "@/lib/webImageProps";

type AiValuation = {
  estimatedValue: string;
  comparisonText: string;
  trend: string;
};

export function PropertyDetailScreen({ initialDetail }: { initialDetail?: PropertyDetail } = {}) {
  const { t, language } = useTranslation();
  const params = useLocalSearchParams<{ id?: string | string[]; returnTo?: string | string[] }>();
  const rawId = typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : "";
  // The URL reads /property/<title words>-<uuid>; the API is asked for the uuid.
  const propertyId = listingKeyFromSegment(rawId);
  const id = propertyId;
  const { isPhone, isTablet } = useResponsive();
  const { data: apiDetail, error, isLoading, isPending, fetchStatus, refetch } = usePropertyDetail(propertyId, initialDetail);
  // Offline, the query waits (paused) rather than fails: that is "not loaded
  // yet", never "this listing does not exist".
  const waitingForNetwork = isPending && fetchStatus === "paused";
  const detailSlow = useSlowPending(isLoading);
  // A mess listing has its own page, with seats, bills and walking time, where the
  // lister's number is revealed only to a signed-in seeker (PRD D6). Send it there.
  const messPage = apiDetail && opensOnMessPage(apiDetail) ? listingPath(apiDetail) : null;
  useEffect(() => {
    if (messPage) router.replace(messPage as never);
  }, [messPage]);
  // An old /property/<uuid> link, or one from before a title change, is swapped
  // for the listing's current URL, which is also the page's canonical.
  const canonicalPath = apiDetail && !messPage ? listingPath(apiDetail) : undefined;
  // This screen's own address (rawId), never the app-wide pathname: the screen
  // stays mounted under whatever is opened from it, and watching the pathname
  // sent every visitor straight back here, so menus and Back looked dead.
  const isFocused = useIsFocused();
  const isOutdated = Boolean(canonicalPath) && !samePath(`/property/${rawId}`, canonicalPath ?? "");
  const returnTo = typeof params.returnTo === "string" ? params.returnTo : undefined;
  useEffect(() => {
    if (!isFocused || !isOutdated || !canonicalPath) return;
    const href = returnTo ? withReturnTo(canonicalPath, returnTo) : canonicalPath;
    router.replace(href as never);
  }, [canonicalPath, isFocused, isOutdated, returnTo]);
  const isBillboard = isBillboardListing(apiDetail);
  const {
    data: similarProperties = [],
    error: similarError,
    isLoading: similarLoading,
    refetch: refetchSimilar,
  } = useSimilarProperties(
    apiDetail?.type,
    apiDetail?.area?.id,
    propertyId,
    isBillboard ? BILLBOARD_SUBTYPE : undefined,
  );

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const canModerate = useAuthStore(
    (s) => s.hydrated && s.user !== null && hasPermission(s.userRoles, "moderate_listing"),
  );
  const isPropertySaved = useSavedStore((s) => s.isSaved(propertyId));
  const toggleSaved = useSavedStore((s) => s.toggleSaved);
  const [bookModalVisible, setBookModalVisible] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [thumbScrollX, setThumbScrollX] = useState(0);
  const [maxThumbScroll, setMaxThumbScroll] = useState(448);
  const [thumbContainerWidth, setThumbContainerWidth] = useState(884);
  const [lightboxVisible, setLightboxVisible] = useState(false);
  const thumbScrollRef = useRef<ScrollView>(null);
  const lightboxThumbScrollRef = useRef<ScrollView>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const property = useMemo(() => {
    if (!apiDetail) return null;

    const rawAmenities = (apiDetail.amenities as Record<string, any>) || {};
    const amenityList = Object.keys(rawAmenities).filter(
      (key) => !["bedrooms", "bathrooms", "floor", "facing", "billboard"].includes(key) && rawAmenities[key]
    );

    const rawImages = apiDetail.media
      ? listingPhotos(apiDetail.media)
      : [];

    // The gallery is the largest image on the page, so it gets a generous
    // width: but still a bounded one, not the 3 MB original.
    const images = rawImages
      .map((url) => cdnImage(url, 1600, 1000))
      .filter((url): url is string => Boolean(url));

    const identity = apiDetail.user?.auth_identities?.[0];
    const lister = listerDisplay(apiDetail.user, t("propertyDetail.verifiedSeller"));
    const location = [apiDetail.area?.name, (apiDetail.area as any)?.city].filter(Boolean).join(", ");

    const isHoliday = isHolidayStayType(apiDetail.listing_type);
    const listingTypeStr = isHoliday
      ? t("propertyCard.holidayStay")
      : apiDetail.listing_type === "rent"
      ? t("propertyDetail.forRent")
      : t("propertyDetail.forSale");

    return {
      id: apiDetail.id,
      title: apiDetail.title,
      location: location || apiDetail.address || t("propertyCard.locationUnavailable"),
      address: apiDetail.address || location || t("propertyDetail.addressUnavailable"),
      latitude: apiDetail.location_lat,
      longitude: apiDetail.location_lng,
      type: displaySubtype(apiDetail.subtype) || (apiDetail.type ? apiDetail.type.charAt(0).toUpperCase() + apiDetail.type.slice(1) : "Property"),
      // What the page prints; `type` above stays the stored value analytics counts by.
      typeLabel: localizedListingTypeName(apiDetail, language) ?? translatePropertyType("Property", language),
      listingType: listingTypeStr,
      price: isPriceOnRequest(apiDetail.price)
        ? priceOnRequestLabel(language)
        : typeof apiDetail.price === "number" ? apiDetail.price.toLocaleString("en-BD") : String(apiDetail.price || 0),
      priceCurrency: isPriceOnRequest(apiDetail.price) ? "" : apiDetail.price_currency === "BDT" ? "৳" : (apiDetail.price_currency || "৳"),
      pricePeriod: isPriceOnRequest(apiDetail.price) || isHoliday ? "" : apiDetail.listing_type === "rent" ? (language === "bn" ? "/মাস" : "/mo") : "",
      priceText: isPriceOnRequest(apiDetail.price)
        ? priceOnRequestLabel(language)
        : `${apiDetail.price_currency === "BDT" ? "৳" : (apiDetail.price_currency || "৳")} ${typeof apiDetail.price === "number" ? apiDetail.price.toLocaleString("en-BD") : String(apiDetail.price || 0)}${isHoliday ? "" : apiDetail.listing_type === "rent" ? (language === "bn" ? "/মাস" : "/mo") : ""}`,
      isVerified: showsVerified(apiDetail),
      isBoosted: false,
      score: (apiDetail as any).score ?? null,
      bedrooms: Number((apiDetail as any).bedrooms ?? rawAmenities.bedrooms ?? 0),
      bathrooms: Number((apiDetail as any).bathrooms ?? rawAmenities.bathrooms ?? 0),
      areaSqft: apiDetail.area_size ? apiDetail.area_size.toLocaleString("en-BD") : null,
      // Placeholder: the API has no valuation yet, so the card below never
      // renders. Wire this up when the backend ships one.
      aiValuation: null as AiValuation | null,
      description: apiDetail.description || t("propertyDetail.noDescription"),
      amenities: amenityList,
      mediaImages: images,
      seller: {
        // A company shows its own name and logo; its contact person is the byline.
        name: lister.isCompany ? apiDetail.user?.full_name || lister.name : lister.name,
        agency: lister.isCompany ? lister.name : (null as string | null),
        isVerified: showsVerified(apiDetail),
        avatarUrl: lister.logoUrl,
        phone: contactPhone(apiDetail),
        whatsapp: apiDetail.whatsapp_number || null,
        email: identity?.email || "",
      },
      // Placeholder, like aiValuation: no API field yet, so the
      // recommendation card never renders.
      aiRecommendation: null as string | null,
      nearbyPlaces: [] as NearbyPlace[],
      similarProperties: similarProperties.map((sim) => {
        const simAmenities = (sim.amenities as Record<string, any>) || {};
        const simBeds = Number(simAmenities.bedrooms ?? 0);
        const simBaths = Number(simAmenities.bathrooms ?? 0);
        const simArea = sim.area_size ? formatLocalizedNumber(sim.area_size.toLocaleString("en-BD"), language) : null;
        const simUnit = translateAreaUnit(sim.area_unit, language);
        const specParts: string[] = [];
        if (simBeds > 0) specParts.push(`${formatLocalizedNumber(simBeds, language)} ${t("propertyDetail.beds")}`);
        if (simBaths > 0) specParts.push(`${formatLocalizedNumber(simBaths, language)} ${t("propertyDetail.baths")}`);
        const simBoard = billboardCardText(sim, t, language);
        if (simBoard?.size) specParts.push(simBoard.size);
        else if (simArea) specParts.push(`${simArea} ${simUnit}`);
        return {
          id: sim.id,
          title: sim.title,
          location: [sim.area?.name, (sim.area as any)?.city].filter(Boolean).join(", ") || sim.address || "Dhaka",
          price: isPriceOnRequest(sim.price)
            ? priceOnRequestLabel(language)
            : `${sim.price_currency || "৳"} ${typeof sim.price === "number" ? formatLocalizedNumber(sim.price.toLocaleString("en-BD"), language) : sim.price}`,
          specs: specParts.join(" · "),
          imageUrl: cdnImage(
            listingCover(sim.media),
            700,
            460,
          ),
          status: sim.status,
          views: (sim.view_count || 0).toLocaleString(),
          score: (sim as any).score ?? null,
        };
      }),
    };
  }, [apiDetail, similarProperties, language, t]);

  /**
   * Back without assuming there is history. A listing is routinely opened in
   * a new tab or reloaded — from the admin panel, from a share link, from
   * search — and a bare router.back() there does nothing at all.
   *
   * The fallback follows the listing: a let returns to /rent, a sale to /buy,
   * so the person lands among listings like the one they were reading.
   */
  const goBack = useCallback(() => {
    const fallback =
      isBillboard && BILLBOARDS_ENABLED
        ? "/billboards"
        : effectiveListingStatus(apiDetail?.status, apiDetail?.listing_type) === "rented" ||
      apiDetail?.listing_type === "rent" ||
      apiDetail?.listing_type === "short_let"
        ? "/rent"
        : apiDetail?.listing_type === "sale"
        ? "/buy"
        : "/";
    safeGoBack({ returnTo: params.returnTo, fallback });
  }, [apiDetail?.listing_type, apiDetail?.status, isBillboard, params.returnTo]);

  // Null while the listing is open, which is the common case.
  const closedNotice = useMemo(() => {
    const display = effectiveListingStatus(apiDetail?.status, apiDetail?.listing_type);
    if (display !== "sold" && display !== "rented") return null;
    return display === "rented"
      ? { label: t("availability.rented"), body: t("propertyDetail.closedRentedBody") }
      : { label: t("availability.sold"), body: t("propertyDetail.closedSoldBody") };
  }, [apiDetail?.status, apiDetail?.listing_type, t]);

  // Reported once per property, and only once the API detail is in hand.
  // `property` can be built from the build-time snapshot before the request
  // resolves, so keying this on its id alone sent price and listing type as
  // undefined and never corrected them. The ref keeps a later render of the
  // same listing from counting a second view.
  const reportedViewFor = useRef<string | null>(null);
  useEffect(() => {
    if (!property || !apiDetail) return;
    if (reportedViewFor.current === apiDetail.id) return;
    reportedViewFor.current = apiDetail.id;
    trackPropertyView({
      id: property.id,
      title: property.title,
      price: apiDetail.price,
      area: property.location,
      listingType: apiDetail.listing_type,
      propertyType: property.type,
    });
  }, [apiDetail, property]);

  const handleCall = () => {
    if (!property?.seller.phone) {
      notify(t("propertyDetail.phoneUnavailableTitle"), t("propertyDetail.phoneUnavailableBody"));
      return;
    }
    trackContactOwner({
      propertyId: property.id,
      method: "call",
    });
    void callPhone(property.seller.phone);
  };

  const openWhatsApp = (message: string) => {
    // The WhatsApp number the owner gave, else the number they can be called on.
    const rawPhone = property?.seller.whatsapp || property?.seller.phone;
    if (!rawPhone) {
      notify(t("propertyDetail.phoneUnavailableTitle"), t("propertyDetail.phoneUnavailableBody"));
      return;
    }
    // The shared builder adds Bangladesh's 88 to a local 01... number; wa.me needs it.
    const url = whatsappUrl(rawPhone, message);
    if (!url) {
      notify(t("propertyDetail.phoneUnavailableTitle"), t("propertyDetail.phoneUnavailableBody"));
      return;
    }
    if (property) {
      trackContactOwner({
        propertyId: property.id,
        method: "whatsapp",
      });
    }
    openExternalUrl(url, () => {
      notify(
        t("propertyDetail.whatsappUnavailableTitle"),
        t("propertyDetail.whatsappUnavailableBody", { phone: rawPhone }),
      );
    });
  };

  const handleWhatsApp = () => {
    const defaultSeller = language === "bn" ? "মালিক" : "Seller";
    const defaultProp = language === "bn" ? "প্রোপার্টি" : "Property";
    const greeting = language === "bn"
      ? `আসসালামু আলাইকুম ${property?.seller.name || defaultSeller}, আমি HomeNet-এ আপনার প্রোপার্টি "${property?.title || defaultProp}" (${property?.priceText ?? ""}) সম্পর্কে জানতে আগ্রহী। প্রোপার্টিটি কি এখনো পাওয়া যাচ্ছে?`
      : `Hello ${property?.seller.name || defaultSeller}, I'm interested in your property "${property?.title || defaultProp}" (${property?.priceText ?? ""}) on HomeNet. Is this property currently available?`;
    openWhatsApp(greeting);
  };

  // There is no visit-booking API, so the request goes to the seller directly
  // instead of a confirmation screen promising a callback nobody schedules.
  const handleRequestVisit = () => {
    if (property) {
      trackContactOwner({
        propertyId: property.id,
        method: "message",
      });
    }
    const link = Platform.OS === "web" && typeof window !== "undefined" ? ` (${window.location.href})` : "";
    const defaultSeller = language === "bn" ? "মালিক" : "Seller";
    const defaultProp = language === "bn" ? "প্রোপার্টি" : "Property";
    const visitMsg = language === "bn"
      ? `আসসালামু আলাইকুম ${property?.seller.name || defaultSeller}, আমি HomeNet-এ তালিকাভুক্ত আপনার প্রোপার্টি "${property?.title || defaultProp}"${link} সরাসরি পরিদর্শন করতে চাই। কখন ভিজিট করা সুবিধাজনক হবে?`
      : `Hello ${property?.seller.name || defaultSeller}, I'd like to visit your property "${property?.title || defaultProp}" listed on HomeNet${link}. When would be a good time to see it?`;
    openWhatsApp(visitMsg);
  };

  // Used to claim the link was copied without copying anything.
  const handleShare = () => {
    if (!property) return;
    void shareLink({ title: property.title });
  };

  // Google Play requires a way to report user-generated content from inside the app.
  // This opens a prepared modal with localized reasons and confirmation.
  const handleReport = () => {
    if (!property || !id) return;
    setReportModalVisible(true);
  };

  // Guests get a "saved on this device" toast from the saved store.
  const handleToggleSaved = () => {
    const target = apiDetail ?? id;
    if (target) void toggleSaved(target);
  };

  const DESKTOP_VISIBLE_COUNT = 8;
  const totalPhotos = property?.mediaImages.length || 0;
  const hasExtraPhotos = totalPhotos > DESKTOP_VISIBLE_COUNT;
  // The desktop mosaic shows the first three photos; narrower screens keep the single photo and thumbnails.
  const isMosaic = !isTablet && totalPhotos >= 3;
  const extraPhotosCount = totalPhotos - DESKTOP_VISIBLE_COUNT;

  const scrollThumbTo = (index: number) => {
    const cardWidth = isPhone ? 82 : 100;
    const gap = isPhone ? 8 : 12;
    const targetX = Math.max(0, index * (cardWidth + gap) - 100);
    thumbScrollRef.current?.scrollTo({ x: targetX, animated: true });
  };

  const handleNextPhoto = () => {
    if (!property || !property.mediaImages.length) return;
    setActiveImageIndex((prev) => {
      const next = Math.min(prev + 1, property.mediaImages.length - 1);
      scrollThumbTo(next);
      return next;
    });
  };

  const handlePrevPhoto = () => {
    if (!property || !property.mediaImages.length) return;
    setActiveImageIndex((prev) => {
      const next = Math.max(prev - 1, 0);
      scrollThumbTo(next);
      return next;
    });
  };

  const handleExpandMore = () => {
    const cardWidth = isPhone ? 82 : 100;
    const gap = isPhone ? 8 : 12;
    const step = 4 * (cardWidth + gap);
    thumbScrollRef.current?.scrollTo({ x: step, animated: true });
    setThumbScrollX(step);
  };

  const handleScrollLeft = () => {
    const cardWidth = isPhone ? 82 : 100;
    const gap = isPhone ? 8 : 12;
    const step = (isPhone ? 2 : 4) * (cardWidth + gap);
    const newX = Math.max(0, thumbScrollX - step);
    thumbScrollRef.current?.scrollTo({ x: newX, animated: true });
    setThumbScrollX(newX);
  };

  const handleScrollRight = () => {
    const cardWidth = isPhone ? 82 : 100;
    const gap = isPhone ? 8 : 12;
    const step = (isPhone ? 2 : 4) * (cardWidth + gap);
    const newX = Math.min(maxThumbScroll, thumbScrollX + step);
    thumbScrollRef.current?.scrollTo({ x: newX, animated: true });
    setThumbScrollX(newX);
  };

  // Effects below call the latest handlers without re-running when they are re-created.
  const photoActionsRef = useRef({ scrollThumbTo, handleNextPhoto, handlePrevPhoto });
  useEffect(() => {
    photoActionsRef.current = { scrollThumbTo, handleNextPhoto, handlePrevPhoto };
  });

  useEffect(() => {
    photoActionsRef.current.scrollThumbTo(activeImageIndex);
    if (lightboxVisible && lightboxThumbScrollRef.current) {
      const targetX = Math.max(0, activeImageIndex * 86 - 160);
      lightboxThumbScrollRef.current.scrollTo({ x: targetX, animated: true });
    }
  }, [activeImageIndex, thumbContainerWidth, lightboxVisible]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && ["INPUT", "TEXTAREA"].includes(target.tagName);
      if (isInput) return;

      if (lightboxVisible) {
        if (e.key === "Escape") {
          setLightboxVisible(false);
        } else if (e.key === "ArrowLeft") {
          photoActionsRef.current.handlePrevPhoto();
        } else if (e.key === "ArrowRight") {
          photoActionsRef.current.handleNextPhoto();
        }
      } else {
        if (e.key === "ArrowLeft") {
          photoActionsRef.current.handlePrevPhoto();
        } else if (e.key === "ArrowRight") {
          photoActionsRef.current.handleNextPhoto();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxVisible]);

  const mapLocationQuery = property
    ? property.latitude && property.longitude
      ? `${property.latitude},${property.longitude}`
      : mapSearchQuery(property.address, property.location)
    : "";

  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapLocationQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const googleMapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapLocationQuery)}`;

  if ((isLoading && !property) || (waitingForNetwork && !property) || messPage) {
    return (
      <AppChrome active="property">
        {/* A listing the build could not fetch exports as this state. A spinner
            has nothing to index, so it stays out until the next build. */}
        <PageMeta title="Property for sale or rent in Bangladesh | HomeNet BD" noindex noCanonical />
        <View style={styles.requestState}>
          {detailSlow && !messPage ? <SlowNetworkNotice onRetry={() => void refetch()} /> : null}
          <ActivityIndicator color={colorTokens.brand} size="large" />
          <Text style={styles.requestError}>
            {waitingForNetwork && !messPage ? t("network.waitingForConnection") : t("propertyDetail.loading")}
          </Text>
        </View>
      </AppChrome>
    );
  }

  const availability = detailAvailability({ hasProperty: Boolean(property), error });

  if (availability === "unavailable") {
    return (
      <AppChrome active="property">
        {/* The API could not answer, which says nothing about the listing. No
            PageMeta here: the exported title, canonical and robots for this
            listing stay as they are, so an outage cannot get it dropped. */}
        <View style={styles.requestState}>
          <Text style={styles.requestError}>{toApiError(error).message}</Text>
          <Pressable
            accessibilityLabel={t("propertyDetail.retry")}
            accessibilityRole="button"
            onPress={() => void refetch()}
            style={({ pressed }) => [styles.retryButton, webPointer, pressed && styles.pressed]}
          >
            <RotateCcw color={colorTokens.onBrand} size={16} />
            <Text style={styles.retryText}>{t("propertyDetail.retry")}</Text>
          </Pressable>
        </View>
      </AppChrome>
    );
  }

  if (!property) {
    return (
      <AppChrome active="property">
        {/* A removed or mistyped listing answers 200 with this message: keep it
            out of the index with noindex, follow and omit the self-referencing
            canonical so Google does not flag deleted URLs as duplicates. */}
        <PageMeta title="Listing not found | HomeNet BD" robots="noindex, follow" noCanonical />
        <View style={styles.requestState}>
          <Text style={styles.requestError}>{error ? toApiError(error).message : t("propertyDetail.notFound")}</Text>
          <Pressable
            accessibilityLabel={error ? t("propertyDetail.retry") : t("propertyDetail.goBack")}
            accessibilityRole="button"
            onPress={() => (error ? void refetch() : goBack())}
            style={({ pressed }) => [styles.retryButton, webPointer, pressed && styles.pressed]}
          >
            <RotateCcw color={colorTokens.onBrand} size={16} />
            <Text style={styles.retryText}>{error ? t("propertyDetail.retry") : t("propertyDetail.goBack")}</Text>
          </Pressable>
        </View>
      </AppChrome>
    );
  }

  const galleryBadges = (
    <View style={styles.galleryBadgesRow}>
      {property.isVerified ? (
        <View style={styles.verifiedTag}>
          <ShieldCheck color="#04cf92" size={14} />
          <Text style={styles.verifiedTagText}>{t("propertyDetail.verifiedBadge")}</Text>
        </View>
      ) : null}

      <View style={styles.forRentTag}>
        <Text style={styles.forRentTagText}>
          {/* Once it is gone it is not "For Rent" any more; the chip reports
              what happened to it instead of what it was offered as. */}
          {closedNotice
            ? closedNotice.label
            : isHolidayStayType(apiDetail?.listing_type)
            ? t("propertyCard.holidayStay")
            : apiDetail?.listing_type === "rent"
            ? t("propertyDetail.forRent")
            : t("propertyDetail.forSale")}
        </Text>
      </View>
    </View>
  );

  const commandDeck =
    canModerate && apiDetail ? (
      <AdminPropertyCommandDeck
        property={{
          id: apiDetail.id,
          title: apiDetail.title,
          status: apiDetail.status,
          areaName: property.location,
        }}
      />
    ) : undefined;

  return (
    <AppChrome active={isBillboard && BILLBOARDS_ENABLED ? "billboards" : "property"} floating={commandDeck}>
      {/* What a search result or a shared link for this URL reads: the kind of
          property, the area and the price, with the first photo as the preview.
          The owner's own title is the page's <h1>. */}
      {apiDetail ? (
        <PageMeta
          title={listingMetaTitle(apiDetail)}
          description={listingMetaDescription(apiDetail)}
          image={listingShareImage(apiDetail)}
          canonicalPath={canonicalPath}
        />
      ) : null}
      {apiDetail ? (
        <JsonLd nodes={[listingSchema(apiDetail), breadcrumbSchema(listingCrumbs(apiDetail))]} />
      ) : null}
      {property.mediaImages[0] ? (
        <Head>
          <link rel="preload" as="image" fetchPriority="high" href={cdnImage(property.mediaImages[0], 1400)} />
        </Head>
      ) : null}
      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          isPhone && styles.scrollBodyPhone,
          commandDeck ? { paddingBottom: isPhone ? 120 : 96 } : null,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header Row: Back Link & Share/Favorite */}
        <View style={styles.topHeaderNav}>
          <Pressable
            onPress={goBack}
            style={({ pressed }) => [styles.backLink, webPointer, pressed && styles.pressed]}
          >
            <ArrowLeft color="#0B1A17" size={18} />
            <Text style={styles.backLinkText}>{t("propertyDetail.back")}</Text>
          </Pressable>

          <View style={styles.actionHeaderBtns}>
            <Pressable
              onPress={handleShare}
              accessibilityRole="button"
              accessibilityLabel={t("propertyDetail.shareProperty")}
              style={({ pressed }) => [styles.actionCircleBtn, webPointer, pressed && styles.pressed]}
            >
              <Share2 color="#0B1A17" size={18} />
            </Pressable>

            <Pressable
              onPress={handleToggleSaved}
              accessibilityRole="button"
              accessibilityLabel={isPropertySaved ? t("propertyDetail.removeFromSaved") : t("propertyDetail.saveProperty")}
              style={({ pressed }) => [styles.actionCircleBtn, webPointer, pressed && styles.pressed]}
            >
              <Heart
                color={isPropertySaved ? "#D4183D" : "#0B1A17"}
                fill={isPropertySaved ? "#D4183D" : "transparent"}
                size={18}
              />
            </Pressable>
          </View>
        </View>


        {/* Main Content & Sidebar Grid */}
        <View style={[styles.mainLayoutGrid, isTablet && styles.mainLayoutGridTablet]}>
          {/* Left Main Details Column */}
          <View style={isTablet ? styles.columnStacked : styles.leftColumn}>
            {/* Hero Image Gallery */}
            <View style={styles.galleryContainer}>
              {isMosaic ? (
                <View style={styles.mosaicContainer}>
                  {/* Left Main Featured Photo */}
                  <Pressable
                    onPress={() => {
                      setActiveImageIndex(0);
                      setLightboxVisible(true);
                    }}
                    style={[styles.mosaicMain, webPointer]}
                    accessibilityRole="button"
                    accessibilityLabel={t("propertyDetail.viewAllPhotos", { count: formatLocalizedNumber(totalPhotos, language) })}
                  >
                    <SafeImage
                      source={{ uri: cdnImage(property.mediaImages[0], 1400) }}
                      accessibilityLabel={`${property.title}, photo 1`}
                      style={styles.mainImage}
                      {...webImageProps({ fetchPriority: "high", loading: "eager" })}
                    />
                    {galleryBadges}
                  </Pressable>

                  {/* Right Column: 2 Stacked Photos */}
                  <View style={styles.mosaicSideCol}>
                    <Pressable
                      onPress={() => {
                        setActiveImageIndex(1);
                        setLightboxVisible(true);
                      }}
                      style={[styles.mosaicSideItem, webPointer]}
                      accessibilityRole="button"
                      accessibilityLabel={`${property.title}, photo 2`}
                    >
                      <SafeImage
                        source={{ uri: cdnImage(property.mediaImages[1], 700) }}
                        accessibilityLabel={`${property.title}, photo 2`}
                        style={styles.mosaicSideImage}
                      />
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        setActiveImageIndex(2);
                        setLightboxVisible(true);
                      }}
                      style={[styles.mosaicSideItem, webPointer]}
                      accessibilityRole="button"
                      accessibilityLabel={`${property.title}, photo 3`}
                    >
                      <SafeImage
                        source={{ uri: cdnImage(property.mediaImages[2], 700) }}
                        accessibilityLabel={`${property.title}, photo 3`}
                        style={styles.mosaicSideImage}
                      />
                      {/* Photo Counter Pill Overlay */}
                      <View style={[styles.photoCountPill, webPointer]}>
                        <Camera color="#FFFFFF" size={13} />
                        <Text style={styles.photoCountText}>{formatLocalizedNumber(totalPhotos, language)}</Text>
                        <Maximize2 color="rgba(255, 255, 255, 0.75)" size={12} style={{ marginLeft: 3 }} />
                      </View>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  onPress={() => setLightboxVisible(true)}
                  style={[styles.mainImageWrap, isPhone && styles.mainImageWrapPhone, webPointer]}
                  onTouchStart={(e) => {
                    touchStartX.current = e.nativeEvent.pageX;
                    touchStartY.current = e.nativeEvent.pageY;
                  }}
                  onTouchEnd={(e) => {
                    const dx = touchStartX.current - e.nativeEvent.pageX;
                    const dy = touchStartY.current - e.nativeEvent.pageY;
                    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
                      if (dx > 0) {
                        handleNextPhoto();
                      } else {
                        handlePrevPhoto();
                      }
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t("propertyDetail.viewAllPhotos", { count: formatLocalizedNumber(totalPhotos, language) })}
                >
                  {property.mediaImages.length ? (
                    <SafeImage
                      source={{ uri: cdnImage(property.mediaImages[activeImageIndex] || property.mediaImages[0], 1400) }}
                      accessibilityLabel={`${property.title}, photo ${activeImageIndex + 1}`}
                      style={styles.mainImage}
                      {...webImageProps({ fetchPriority: "high", loading: "eager" })}
                    />
                  ) : (
                    <View style={styles.mediaPlaceholder}>
                      <Building2 color="#6B7D78" size={48} />
                      <Text style={styles.mediaPlaceholderText}>{t("propertyDetail.noPhotos")}</Text>
                    </View>
                  )}

                  {galleryBadges}

                  {/* Photo Counter & Fullscreen Trigger Badge */}
                  {property.mediaImages.length > 0 ? (
                    <View style={[styles.photoCountPill, webPointer]}>
                      <Camera color="#FFFFFF" size={13} />
                      <Text style={styles.photoCountText}>
                        {t("propertyDetail.photoOf", {
                          current: formatLocalizedNumber(activeImageIndex + 1, language),
                          total: formatLocalizedNumber(property.mediaImages.length, language),
                        })}
                      </Text>
                      <Maximize2 color="rgba(255, 255, 255, 0.75)" size={12} style={{ marginLeft: 3 }} />
                    </View>
                  ) : null}
                </Pressable>
              )}

              {/* Thumbnails Row with navigation arrows for both PC & Mobile (the mosaic replaces it) */}
              {!isMosaic ? (
                <View
                  style={styles.thumbnailsContainer}
                  onLayout={(e) => {
                    const w = e.nativeEvent.layout.width;
                    if (w > 0) setThumbContainerWidth(w);
                  }}
                >
                  {thumbScrollX > 8 ? (
                    <Pressable
                      onPress={handleScrollLeft}
                      style={({ pressed }) => [
                        styles.thumbScrollBtn,
                        styles.thumbScrollBtnLeft,
                        webPointer,
                        pressed && styles.pressed,
                      ]}
                      accessibilityLabel={t("propertyDetail.prevThumbnails")}
                    >
                      <ChevronLeft color="#FFFFFF" size={18} />
                    </Pressable>
                  ) : null}

                  <ScrollView
                    ref={thumbScrollRef}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.thumbnailsScrollContent}
                    scrollEventThrottle={16}
                    onScroll={(e) => setThumbScrollX(e.nativeEvent.contentOffset.x)}
                    onContentSizeChange={(contentWidth) => {
                      setMaxThumbScroll(Math.max(0, contentWidth - thumbContainerWidth));
                    }}
                  >
                    {property.mediaImages.map((img, idx) => {
                      const isEighthCard = idx === 7;
                      const showPlusBadge = !isPhone && hasExtraPhotos && isEighthCard && thumbScrollX < 40;

                      return (
                        <Pressable
                          key={idx}
                          onPress={() => {
                            setActiveImageIndex(idx);
                            if (showPlusBadge) {
                              handleExpandMore();
                            }
                          }}
                          style={[
                            styles.thumbnailCard,
                            isPhone && styles.thumbnailCardPhone,
                            activeImageIndex === idx ? styles.thumbnailCardActive : styles.thumbnailCardInactive,
                            webPointer,
                          ]}
                        >
                          <SafeImage
                            source={{ uri: cdnImage(img, 240) }}
                            accessibilityLabel={`${property.title}, photo ${idx + 1}`}
                            style={styles.thumbnailImg}
                            {...webImageProps({ loading: "lazy" })}
                          />
                          {showPlusBadge ? (
                            <View style={styles.moreImagesOverlay}>
                              <Text style={styles.moreImagesText}>
                                {t("propertyDetail.moreImages", { count: formatLocalizedNumber(extraPhotosCount, language) })}
                              </Text>
                            </View>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  {maxThumbScroll > 10 && thumbScrollX < maxThumbScroll - 8 ? (
                    <Pressable
                      onPress={handleScrollRight}
                      style={({ pressed }) => [
                        styles.thumbScrollBtn,
                        styles.thumbScrollBtnRight,
                        webPointer,
                        pressed && styles.pressed,
                      ]}
                      accessibilityLabel={t("propertyDetail.moreThumbnails")}
                    >
                      <ChevronRight color="#FFFFFF" size={18} />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>

            {/* Property Overview Header */}
            <View style={styles.overviewHeaderCard}>
              <View style={styles.titleCategoryRow}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{property.typeLabel}</Text>
                </View>
                {/* The Verified badge is on the gallery (galleryBadges), which
                    renders in every media branch including the no-photo
                    placeholder. A second copy here said the same thing twice
                    within one screen. */}
              </View>

              {/* Said once, above the title, before the reader weighs the
                  price or reaches for the call button. The word follows the
                  listing type: the API stores a closed let as "sold", and
                  telling a tenant this flat was sold would be plainly wrong. */}
              {closedNotice ? (
                <View style={styles.closedNotice} aria-live="polite">
                  <Text style={styles.closedNoticeLabel}>{closedNotice.label}</Text>
                  <Text style={styles.closedNoticeBody}>{closedNotice.body}</Text>
                </View>
              ) : null}

              <Text accessibilityRole="header" aria-level={1} style={styles.propertyTitle}>{property.title}</Text>

              <View style={styles.locationSubRow}>
                <MapPin color="#04cf92" size={16} />
                <Text style={styles.locationSubText}>{property.location}</Text>
              </View>

              {/* Key Specs Bar - Rightmove Micro-label + Value Layout */}
              <View style={styles.keySpecsRow}>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>{t("propertyDetail.propertyType")}</Text>
                  <View style={styles.specValueRow}>
                    <Building2 color="#04cf92" size={16} />
                    <Text style={styles.specText}>{property.typeLabel}</Text>
                  </View>
                </View>

                {property.bedrooms > 0 ? (
                  <>
                    <View style={styles.specDivider} />
                    <View style={styles.specItem}>
                      <Text style={styles.specLabel}>{t("propertyDetail.bedrooms")}</Text>
                      <View style={styles.specValueRow}>
                        <BedDouble color="#04cf92" size={16} />
                        <Text style={styles.specText}>
                          {formatLocalizedNumber(property.bedrooms, language)} {t("propertyDetail.beds")}
                        </Text>
                      </View>
                    </View>
                  </>
                ) : null}

                {property.bathrooms > 0 ? (
                  <>
                    <View style={styles.specDivider} />
                    <View style={styles.specItem}>
                      <Text style={styles.specLabel}>{t("propertyDetail.bathrooms")}</Text>
                      <View style={styles.specValueRow}>
                        <Bath color="#04cf92" size={16} />
                        <Text style={styles.specText}>
                          {formatLocalizedNumber(property.bathrooms, language)} {t("propertyDetail.baths")}
                        </Text>
                      </View>
                    </View>
                  </>
                ) : null}

                {property.areaSqft ? (
                  <>
                    <View style={styles.specDivider} />
                    <View style={styles.specItem}>
                      <Text style={styles.specLabel}>{t("propertyDetail.size")}</Text>
                      <View style={styles.specValueRow}>
                        <Maximize2 color="#04cf92" size={16} />
                        <Text style={styles.specText}>
                          {t("propertyDetail.areaSqft", { count: formatLocalizedNumber(property.areaSqft, language) })}
                        </Text>
                      </View>
                    </View>
                  </>
                ) : null}
              </View>
            </View>

            {listingVideos(apiDetail?.media).length ? (
              <View style={styles.sectionCard}>
                <Text accessibilityRole="header" aria-level={2} style={styles.sectionHeading}>{t("listingMedia.videoHeading")}</Text>
                <PropertyVideos active={isFocused} media={apiDetail?.media} title={property.title} />
              </View>
            ) : null}

            {isBillboard && apiDetail ? <BillboardFacts listing={apiDetail} /> : null}

            {/* AI Property Valuation Box */}
            {property.aiValuation ? (
            <View style={styles.aiValuationCard}>
              <View style={styles.aiValuationHeader}>
                <Text style={styles.aiValuationTitle}>{t("propertyDetail.aiValuationTitle")}</Text>
              </View>

              <Text style={styles.aiValuationDesc}>
                Estimated fair value <Text style={styles.boldText}>৳ {property.aiValuation.estimatedValue}{property.pricePeriod}</Text>.{" "}
                {property.aiValuation.comparisonText}
              </Text>

              <View style={styles.aiTrendBadge}>
                <TrendingUp color="#04cf92" size={14} />
                <Text style={styles.aiTrendText}>{property.aiValuation.trend}</Text>
              </View>
            </View>
            ) : null}

            {/* About this property */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>{t(isBillboard ? "billboard.facts.about" : "propertyDetail.aboutProperty")}</Text>
              <Text style={styles.descriptionParagraph}>{property.description}</Text>

              {/* Amenities Grid */}
              <View style={styles.amenitiesCheckGrid}>
                {property.amenities.map((am) => (
                  <View key={am} style={styles.amenityCheckItem}>
                    <Check color="#04cf92" size={16} />
                    <Text style={styles.amenityCheckText}>{translateAmenity(am, language)}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Location & neighbourhood */}
            <PropertyLocationSection
              address={property.address}
              location={property.location}
              mapEmbedUrl={googleMapsEmbedUrl}
              mapExternalUrl={googleMapsExternalUrl}
              approximate={!(property.latitude && property.longitude)}
              nearbyPlaces={property.nearbyPlaces}
              title={property.title}
            />

            {/* Similar properties Carousel */}
            {property.similarProperties && property.similarProperties.length > 0 && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderBetween}>
                <Text style={styles.sectionHeading}>{t(isBillboard ? "billboard.facts.similar" : "propertyDetail.similarProperties")}</Text>
                <AppLink href={isBillboard && BILLBOARDS_ENABLED ? "/billboards" : "/buy"} style={styles.seeAllTap}>
                  <Text style={styles.seeAllLink}>{t("propertyDetail.seeAll")}</Text>
                </AppLink>
              </View>

              {similarLoading ? (
                <ActivityIndicator color="#04cf92" size="small" />
              ) : similarError ? (
                <Pressable onPress={() => void refetchSimilar()} style={styles.similarRequestState}>
                  <RotateCcw color="#04cf92" size={15} />
                  <Text style={styles.similarLoc}>
                    {similarError ? toApiError(similarError).message : t("propertyDetail.similarError")}{" "}
                    {t("propertyDetail.pressToRetry")}
                  </Text>
                </Pressable>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.similarScroll}>
                  <View style={styles.similarRow}>
                    {property.similarProperties.map((sim) => (
                      <AppLink href={propertyPath(sim)} key={sim.id} style={styles.similarCard}>
                        {sim.imageUrl ? (
                          <SafeImage
                            source={{ uri: cdnImage(sim.imageUrl, 480) }}
                            accessibilityLabel={sim.title}
                            style={styles.similarThumb}
                            {...webImageProps({ loading: "lazy" })}
                          />
                        ) : (
                          <View style={[styles.similarThumb, styles.similarThumbPlaceholder]}>
                            <Building2 color="#6B7D78" size={24} />
                          </View>
                        )}
                        <View style={styles.similarInfo}>
                          <View style={styles.similarPriceRow}>
                            <Text style={styles.similarPrice}>{sim.price}</Text>
                            {sim.score ? (
                              <View style={styles.similarScoreBadge}>
                                <Text style={styles.similarScoreText}>{sim.score}</Text>
                              </View>
                            ) : null}
                          </View>
                          <Text numberOfLines={1} style={styles.similarTitle}>{sim.title}</Text>
                          <Text style={styles.similarLoc}>{sim.location}</Text>
                          <Text style={styles.similarSpecs}>{sim.specs}</Text>
                        </View>
                      </AppLink>
                    ))}
                    {property.similarProperties.length === 0 ? (
                      <Text style={styles.similarLoc}>{t("propertyDetail.noSimilar")}</Text>
                    ) : null}
                  </View>
                </ScrollView>
              )}
            </View>
            )}
          </View>

          {/* Right Sidebar Column (Sticky Seller Card & AI Rec) */}
          <View style={isTablet ? styles.columnStacked : styles.rightColumn}>
            {/* Seller Contact Card */}
            <View style={styles.sellerCard}>
              <View style={styles.sellerRow}>
                {property.seller.avatarUrl ? (
                  <Image source={{ uri: property.seller.avatarUrl }} accessibilityLabel={property.seller.name} style={styles.sellerAvatar} />
                ) : (
                  <View style={[styles.sellerAvatar, styles.sellerAvatarPlaceholder]}>
                    <UserRound color="#4F625D" size={24} />
                  </View>
                )}
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.sellerName}>{property.seller.name}</Text>
                  {property.seller.agency ? (
                    <Text style={styles.sellerAgency}>{property.seller.agency}</Text>
                  ) : null}
                </View>
              </View>

              {/* Asking Price Callout */}
              <View style={styles.priceCalloutWrap}>
                <View style={styles.priceCalloutHeader}>
                  <Text style={styles.priceCalloutLabel}>
                    {t(closedNotice ? "propertyDetail.lastAskingPrice" : isBillboard ? "billboard.facts.monthlyRent" : "propertyDetail.askingPrice")}
                  </Text>
                  {property.score ? (
                    <View style={styles.scoreBadge}>
                      <Text style={styles.scoreBadgeText}>{property.score}</Text>
                    </View>
                  ) : null}
                </View>
                <NoTranslateText style={styles.priceCalloutValue}>
                  {/* "Contact for price" has no currency: joining skips it, or the line starts with a space. */}
                  {[property.priceCurrency, property.price].filter(Boolean).join(" ")}{" "}
                  <Text style={styles.priceCalloutPeriod}>{property.pricePeriod}</Text>
                </NoTranslateText>
              </View>

              {/* Action Buttons Row. Gone once the deal has closed: calling
                  or booking a viewing for a flat that is already sold or let
                  wastes the reader's time and the owner's, and leaving the
                  buttons there reads as though it is still going. The notice
                  above the title says what happened. */}
              {closedNotice ? null : (
              <View style={styles.sellerActionsRow}>
                <Pressable
                  accessibilityLabel={t("propertyDetail.callSeller")}
                  disabled={!property.seller.phone}
                  onPress={handleCall}
                  style={({ pressed }) => [
                    styles.sellerActionBtn,
                    webPointer,
                    pressed && styles.pressed,
                    !property.seller.phone && styles.actionBtnDisabled,
                  ]}
                >
                  <Phone color={colorTokens.ink} size={16} />
                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.sellerActionText}>
                    {t("propertyDetail.callSeller")}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityLabel={t("propertyDetail.whatsappAgent")}
                  disabled={!property.seller.phone}
                  onPress={handleWhatsApp}
                  style={({ pressed }) => [
                    styles.whatsAppActionBtn,
                    webPointer,
                    pressed && styles.pressed,
                    !property.seller.phone && styles.actionBtnDisabled,
                  ]}
                >
                  <WhatsAppIcon size={18} color="#25D366" style={styles.whatsAppIcon} />
                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.whatsAppActionText}>
                    {t("propertyDetail.whatsappAgent")}
                  </Text>
                </Pressable>

                {/* Book a visit Button */}
                <Pressable
                  onPress={() => setBookModalVisible(true)}
                  style={({ pressed }) => [styles.bookVisitBtn, webPointer, pressed && styles.pressed]}
                >
                  <Calendar color="#0B1A17" size={16} />
                  <Text style={styles.bookVisitBtnText}>{t("propertyDetail.bookViewing")}</Text>
                </Pressable>
              </View>
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("propertyDetail.reportListing")}
                onPress={handleReport}
                style={({ pressed }) => [styles.reportBtn, webPointer, pressed && styles.pressed]}
              >
                <Flag color="#4F625D" size={14} />
                <Text style={styles.reportBtnText}>{t("propertyDetail.reportListing")}</Text>
              </Pressable>
            </View>

            {/* AI Recommendation Box */}
            {property.aiRecommendation ? (
            <View style={styles.aiRecCard}>
              <View style={styles.aiRecHeader}>
                <Text style={styles.aiRecTitle}>{t("propertyDetail.aiRecTitle")}</Text>
              </View>

              <Text style={styles.aiRecBody}>{property.aiRecommendation}</Text>
            </View>
            ) : null}
          </View>
        </View>
      </ScrollView>

      <BookVisitModal
        onCall={handleCall}
        onClose={() => setBookModalVisible(false)}
        onRequestVisit={handleRequestVisit}
        propertyTitle={property.title}
        sellerName={property.seller.name}
        sellerPhone={property.seller.phone}
        visible={bookModalVisible}
      />

      <PropertyLightbox
        activeIndex={activeImageIndex}
        images={property.mediaImages}
        onClose={() => setLightboxVisible(false)}
        onNext={handleNextPhoto}
        onPrev={handlePrevPhoto}
        onSelect={setActiveImageIndex}
        thumbScrollRef={lightboxThumbScrollRef}
        title={property.title}
        visible={lightboxVisible}
      />

      <ReportListingModal
        onClose={() => setReportModalVisible(false)}
        propertyId={property.id}
        propertyTitle={property.title}
        visible={reportModalVisible}
      />
    </AppChrome>
  );
}
