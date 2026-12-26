import React, { memo } from "react";
import { callPhone } from "@/lib/phone";
import { SafeImage } from "@/components/SafeImage";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  Bath,
  BedDouble,
  Camera,
  Heart,
  LandPlot,
  Lightbulb,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
} from "@/components/icons";
import { WhatsAppIcon } from "@/features/property/components/WhatsAppIcon";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";
import { useResponsive } from "@/hooks/useResponsive";
import { cdnImage } from "@/lib/cloudinaryImage";
import { isMessSubtype, listingPath } from "@/lib/listingPath";
import { isSafeLinkUrl, openExternalUrl } from "@/lib/safeUrl";
import { contactPhone, listerDisplay, listerInitials, whatsappUrl } from "@/features/property/utils/lister";
import { effectiveListingStatus, useTranslation, formatLocalizedPrice, isPriceOnRequest, formatLocalizedNumber, translateAreaUnit, type SupportedLanguage } from "@/i18n";
import type { Property } from "@/features/property/types/property";
import { isHolidayStayType } from "@/features/property/utils/listingType";
import { AdminListingActions } from "@/features/property/components/AdminListingActions";
import { useSavedStore } from "@/stores/savedStore";
import { ListingLinkText } from "@/components/ListingLinkText";
import { listingCover, listingPhotos } from "@/features/property/utils/listingMedia";
import { listingAddress, localizedListingTypeName } from "@/features/property/utils/typeName";
import { trackContactOwner } from "@/lib/analytics";
import { isBillboardSubtype, showsVerified } from "@/features/billboard/billboard";
import { billboardCardText } from "@/features/billboard/billboardText";
import { webImageProps } from "@/lib/webImageProps";

export type PropertyCardVariant = "standard" | "feature";

/**
 * Fixed standard numeric height including card content and spacing for layout optimization.
 */
export const CARD_HEIGHT = 380;

export interface PropertyCardProps {
  property: Property;
  /**
   * `standard`: photo above a fact block. The default everywhere.
   * `feature` : photo fills the card, facts overlay it. Curated rails only;
   *              see the scrim note below before reusing it.
   */
  variant?: PropertyCardVariant;
  saved?: boolean;
  /** Receives the card's property, so a list can pass one stable handler to every card. */
  onSave?: (property: Property) => void;
  onPress?: (property: Property) => void;
  imageHeight?: number;
  width?: number;
  style?: StyleProp<ViewStyle>;
  /**
   * Marks a card as illustration rather than a real listing — the landing
   * page's marketing preview, for instance. Such a card is backed by static
   * sample data, so moderation controls must not appear on it: acting on one
   * would send a request for an id that does not exist.
   */
  decorative?: boolean;
  /** The first result: its photo is likely the LCP, so it loads eagerly at high priority. */
  priority?: boolean;
}

/** The phone card's contact labels: one line each, and only so much growth with a large system font. */
const ACTION_LABEL = { numberOfLines: 1, maxFontSizeMultiplier: 1.3 } as const;

function readSpecs(property: Property, lang: SupportedLanguage) {
  const amenities = (property.amenities ?? {}) as Record<string, unknown>;
  const num = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const bedsVal = num(property.bedrooms ?? amenities.bedrooms);
  const bathsVal = num(property.bathrooms ?? amenities.bathrooms);
  return {
    // `land` and `parking` carry neither, so both legitimately come back null.
    beds: bedsVal !== null ? formatLocalizedNumber(bedsVal, lang) : null,
    baths: bathsVal !== null ? formatLocalizedNumber(bathsVal, lang) : null,
    area: property.area_size
      ? `${formatLocalizedNumber(property.area_size.toLocaleString("en-BD"), lang)} ${translateAreaUnit(property.area_unit, lang)}`
      : null,
  };
}

function PropertyCardComponent({
  property,
  variant = "standard",
  saved = false,
  onSave,
  onPress,
  imageHeight,
  width,
  style,
  decorative = false,
  priority = false,
}: PropertyCardProps) {
  const { t, language } = useTranslation();
  const { isPhone } = useResponsive();

  const original = listingCover(property.media);

  const location =
    [property.area?.name, property.area?.city].filter(Boolean).join(", ") ||
    property.address ||
    t("propertyCard.locationUnavailable");

  const isRent = property.listing_type === "rent";
  const isHoliday = isHolidayStayType(property.listing_type);
  const intentLabel = isHoliday ? t("propertyCard.holidayStay") : t(isRent ? "propertyCard.forRent" : "propertyCard.forSale");
  const price = formatLocalizedPrice(property.price, property.price_currency || "BDT", language);
  const board = billboardCardText(property, t, language);
  const baseSpecs = readSpecs(property, language);
  // A board is bought by its sides, "40 × 20 ft", not by its area.
  const specs = board?.size ? { ...baseSpecs, area: board.size } : baseSpecs;
  const lister = listerDisplay(property.user, t("search.results.owner"));
  const verified = showsVerified(property);
  const isFeature = variant === "feature";

  const open = () => {
    if (onPress) onPress(property);
    else if (property.id) router.push(listingPath(property) as never);
  };

  const mediaHeight = imageHeight ?? (isFeature ? (isPhone ? 300 : 360) : isPhone ? 190 : 210);

  // Widest a card gets is ~600 (half of the 1240 container); a feature card
  // spans it. Fetch at 2x that for retina, and pass the height so the crop
  // matches the box instead of arriving at the wrong aspect ratio.
  const photo = cdnImage(original, isFeature ? 1240 : 1200, mediaHeight * 2);

  // A closed listing now appears inside /buy and /rent rather than on a page
  // of its own, so the card has to say so itself. The word follows the
  // listing type: the API stores a closed let as "sold" too.
  const closedStatus = effectiveListingStatus(property.status, property.listing_type);
  // A deal that has closed: no one can enquire, call or book it any more.
  const isClosed = closedStatus === "sold" || closedStatus === "rented";
  const closedLabel =
    closedStatus === "rented"
      ? t("availability.rented")
      : closedStatus === "sold"
      ? t("availability.sold")
      : null;

  const mediaBadges =
    closedLabel || verified ? (
      <View style={styles.badgeRow} pointerEvents="none">
        {/* Ink, not the brand fill: this is a statement of fact about the
            listing, and it has to hold contrast over any photograph. */}
        {closedLabel ? (
          <View style={styles.closedBadge}>
            <Text style={styles.closedBadgeText}>{closedLabel}</Text>
          </View>
        ) : null}
        {verified ? (
          <View style={styles.verifiedBadge}>
            <ShieldCheck color={colorTokens.info} size={13} strokeWidth={2.4} />
            <Text style={styles.verifiedText}>{t("propertyCard.verified")}</Text>
          </View>
        ) : null}
      </View>
    ) : null;

  const isSavedInStore = useSavedStore((state) => state.isSaved(property?.id));
  const isCardSaved = saved !== undefined ? saved : isSavedInStore;

  const handleSave = (e?: any) => {
    if (e && typeof e.stopPropagation === "function") {
      e.stopPropagation();
    }
    if (onSave) {
      onSave(property);
    } else if (property) {
      void useSavedStore.getState().toggleSaved(property);
    }
  };

  /**
   * Rendered as a SIBLING of the card's pressable, never a child.
   * react-native-web renders Pressable as <button>, and a nested button is
   * invalid HTML: it breaks hydration and swallows the inner click.
   */
  const saveButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isCardSaved
          ? t("propertyCard.removeFromSaved", { title: property.title })
          : t("propertyCard.saveProperty", { title: property.title })
      }
      onPress={handleSave}
      style={({ hovered, pressed }: any) => [
        styles.saveButton,
        hovered && { backgroundColor: "#FFFFFF", transform: [{ scale: 1.06 }] },
        pressed && { transform: [{ scale: 0.94 }] },
        webPointer,
      ]}
    >
      <Heart
        color={isCardSaved ? "#D4183D" : colorTokens.ink}
        fill={isCardSaved ? "#D4183D" : "transparent"}
        size={17}
      />
    </Pressable>
  );

  // Renders nothing unless staff have armed moderation and hold
  // `moderate_listing`; the card's geometry is identical either way.
  const adminActions = decorative ? null : <AdminListingActions property={property} />;

  const placeholder = (
    <View style={styles.placeholder}>
      <LandPlot color={colorTokens.subtle} size={30} />
      <Text style={styles.placeholderText}>{t("propertyCard.noPhoto")}</Text>
    </View>
  );

  // ── Mobile Rightmove Alignment (< 768px / isPhone) ──────────────────────
  const images = React.useMemo(() => listingPhotos(property.media), [property.media]);

  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [cardWidth, setCardWidth] = React.useState(0);

  const hasFloorPlan = Boolean(property.amenities?.floor_plan || property.amenities?.floorPlan);

  const recencyText = React.useMemo(() => {
    const dateStr = property.updated_at || property.published_at || property.created_at;
    if (!dateStr) return null;
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return null;
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) {
      return t("propertyCard.addedToday");
    }
    const formatted = date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return property.updated_at && property.updated_at !== property.created_at
      ? t("propertyCard.updatedDate", { date: formatted })
      : t("propertyCard.addedDate", { date: formatted });
  }, [property.updated_at, property.published_at, property.created_at, t, language]);

  // A mess lister's number is shown only after a signed-in, rate-limited reveal on
  // the listing's own page (PRD D6), never on a search card.
  const isMess = isMessSubtype(property.subtype);
  const sellerPhone = isMess
    ? null
    : contactPhone(property) || (property as any).seller?.phone || null;
  const whatsappNumber = isMess
    ? null
    : property.whatsapp_number?.trim() || sellerPhone;
  // Under the lister's name: the number to ring (when the listing is still open),
  // else what the lister is. A company is never called the direct owner.
  const ownerSub =
    (!isClosed ? sellerPhone : null) ??
    // A billboard may be listed by someone who does not own it, so it claims neither.
    (lister.isCompany || isBillboardSubtype(property.subtype)
      ? null
      : verified
      ? t("search.results.verifiedListing")
      : t("search.results.directOwner"));

  const handleCall = (e?: any) => {
    e?.stopPropagation?.();
    if (!sellerPhone) {
      open();
      return;
    }
    trackContactOwner({
      propertyId: property.id,
      method: "call",
    });
    void callPhone(sellerPhone);
  };

  const handleWhatsApp = (e?: any) => {
    e?.stopPropagation?.();
    if (!whatsappNumber) {
      open();
      return;
    }
    trackContactOwner({
      propertyId: property.id,
      method: "whatsapp",
    });
    const defaultProp = language === "bn" ? "প্রোপার্টি" : "Property";
    // "Hello the owner" reads wrong: greet a nameless lister as the seller.
    const hasName = lister.isCompany || Boolean(property.user?.full_name?.trim());
    const greetName = hasName ? lister.name : language === "bn" ? "মালিক" : "Seller";
    const greeting = language === "bn"
      ? `আসসালামু আলাইকুম ${greetName}, আমি HomeNet-এ আপনার প্রোপার্টি "${property.title || defaultProp}" সম্পর্কে আগ্রহী। এটি কি এখনো পাওয়া যাচ্ছে?`
      : `Hello ${greetName}, I am interested in your property "${property.title || defaultProp}" on HomeNet. Is it currently available?`;
    // The shared builder adds Bangladesh's 88 to a local 01... number; wa.me needs it.
    const waUrl = whatsappUrl(whatsappNumber, greeting);
    if (waUrl && isSafeLinkUrl(waUrl)) {
      openExternalUrl(waUrl);
    } else {
      // A number too short to dial: offer the enquiry form, as for no number at all.
      open();
    }
  };

  const handleInquire = (e?: any) => {
    e?.stopPropagation?.();
    trackContactOwner({
      propertyId: property.id,
      method: "message",
    });
    open();
  };

  if (isPhone) {
    // A readable kind ("Apartment Project"), not the stored code ("apartment_project").
    const typeName = localizedListingTypeName(property, language) ?? t("propertyCard.property");

    return (
      <View
        style={[styles.mobileCardShell, width ? { width } : null, style]}
        onLayout={(e) => setCardWidth(e.nativeEvent.layout.width)}
      >
        <View style={styles.mobileCard}>
          {/* Main Card Tappable Area */}
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={[property.title, intentLabel, price, lister.name].filter(Boolean).join(", ")}
            onPress={open}
            style={({ pressed }) => [
              styles.mobileCardBodyPressable,
              webPointer,
              pressed && { opacity: 0.96 },
            ]}
          >
            {/* 1. Media Container & Carousel */}
            <View style={styles.mobileMediaContainer}>
              {images.length > 1 ? (
                <ScrollView
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  nestedScrollEnabled
                  onScroll={(e: any) => {
                    const x = e.nativeEvent.contentOffset.x;
                    const w = e.nativeEvent.layoutMeasurement.width;
                    if (w > 0) {
                      const idx = Math.round(x / w);
                      if (idx !== activeImageIndex && idx >= 0 && idx < images.length) {
                        setActiveImageIndex(idx);
                      }
                    }
                  }}
                  scrollEventThrottle={16}
                  style={StyleSheet.absoluteFill}
                >
                  {images.map((imgUri, idx) => (
                    <View
                      key={`${imgUri}-${idx}`}
                      style={[styles.mobileSlide, cardWidth > 0 ? { width: cardWidth } : null]}
                    >
                      <SafeImage
                        source={{ uri: cdnImage(imgUri, 800, 480) }}
                        accessibilityLabel={`${property.title} photo ${idx + 1}`}
                        style={styles.fill}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                        priority={idx === 0 && priority ? "high" : "normal"}
                        {...webImageProps(idx === 0 && priority ? { fetchPriority: "high", loading: "eager" } : { loading: "lazy" })}
                      />
                    </View>
                  ))}
                </ScrollView>
              ) : images.length === 1 ? (
                <SafeImage
                  source={{ uri: cdnImage(images[0], 800, 480) }}
                  accessibilityLabel={property.title}
                  style={styles.fill}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  priority={priority ? "high" : "normal"}
                  {...webImageProps(priority ? { fetchPriority: "high", loading: "eager" } : { loading: "lazy" })}
                />
              ) : (
                placeholder
              )}

              {/* Top-left image counter badge */}
              {images.length > 0 ? (
              <View style={[styles.imageCounterBadge, mediaBadges && styles.imageCounterBelowBadges]} pointerEvents="none">
                <Camera size={13} color={colorTokens.onInk} strokeWidth={2.2} />
                <Text style={styles.imageCounterText}>
                  {`${activeImageIndex + 1}/${images.length}`}
                </Text>
                {hasFloorPlan ? (
                  <>
                    <View style={styles.counterDivider} />
                    <Text style={styles.floorPlanText}>{t("propertyCard.floorPlan")}</Text>
                  </>
                ) : null}
              </View>
              ) : null}

              {/* Bottom dots */}
              {images.length > 1 ? (
                <View style={styles.dotsContainer} pointerEvents="none">
                  {images.slice(0, 5).map((_, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.dot,
                        activeImageIndex === idx && styles.dotActive,
                      ]}
                    />
                  ))}
                </View>
              ) : null}
            </View>

            {/* 2. The price in a band under the photo, as on Rightmove's phone
                results. A verified listing gets the dark brand band with its label
                (Rightmove's "Featured property"); any other a light one. */}
            <View style={[styles.priceBand, verified && styles.priceBandVerified]}>
              {verified ? (
                <View style={styles.priceBandLabelRow}>
                  <ShieldCheck size={13} color={colorTokens.onInk} strokeWidth={2.4} />
                  <Text style={styles.priceBandLabel}>{t("propertyCard.verifiedFull")}</Text>
                </View>
              ) : null}
              <Text style={[styles.priceBandPrice, verified && styles.priceBandPriceVerified]}>
                {price}
                {isRent && !isPriceOnRequest(property.price) ? (
                  <Text style={[styles.priceBandSuffix, verified && styles.priceBandSuffixVerified]}>
                    {t("propertyCard.perMonth")}
                  </Text>
                ) : null}
              </Text>
            </View>

            {/* 3. Where it is, then what it is: kind, bedrooms, bathrooms. */}
            <View style={styles.mobileBody}>
              <ListingLinkText href={listingPath(property)} numberOfLines={2} style={styles.mobileAddress}>
                {listingAddress(property) ?? location}
              </ListingLinkText>

              <View style={styles.mobileFactsRow}>
                <Text numberOfLines={1} style={styles.mobileFactText}>
                  {typeName}
                </Text>
                {specs.beds ? (
                  <View style={styles.mobileFact} accessibilityLabel={`${specs.beds} ${t("propertyDetail.beds")}`}>
                    <BedDouble color={colorTokens.ink} size={16} strokeWidth={1.8} />
                    <Text style={styles.mobileFactText}>{specs.beds}</Text>
                  </View>
                ) : null}
                {specs.baths ? (
                  <View style={styles.mobileFact} accessibilityLabel={`${specs.baths} ${t("propertyDetail.baths")}`}>
                    <Bath color={colorTokens.ink} size={16} strokeWidth={1.8} />
                    <Text style={styles.mobileFactText}>{specs.baths}</Text>
                  </View>
                ) : null}
                {specs.area ? (
                  <View style={styles.mobileFact}>
                    <Maximize2 color={colorTokens.ink} size={14} strokeWidth={1.8} />
                    <Text style={styles.mobileFactText}>{specs.area}</Text>
                  </View>
                ) : null}
                {board?.lighting ? (
                  <View style={styles.mobileFact}>
                    <Lightbulb color={colorTokens.ink} size={15} strokeWidth={1.8} />
                    <Text style={styles.mobileFactText}>{board.lighting}</Text>
                  </View>
                ) : null}
              </View>

              {recencyText ? (
                <Text numberOfLines={1} style={styles.mobileRecencyText}>
                  {t("search.results.addedBy", { recency: recencyText, name: lister.name })}
                </Text>
              ) : null}
            </View>

            {/* 4. Lister identity strip: avatar/logo, lister name, and phone or direct-owner label */}
            <View style={styles.mobileListerStrip}>
              <View style={[styles.mobileListerAvatar, lister.logoUrl ? styles.mobileListerLogo : null]}>
                {lister.logoUrl ? (
                  <SafeImage
                    source={{ uri: lister.logoUrl }}
                    accessibilityLabel={lister.name}
                    style={styles.fill}
                    contentFit="contain"
                  />
                ) : (
                  <Text style={styles.mobileListerInitials}>{listerInitials(lister.name) || "H"}</Text>
                )}
              </View>
              <View style={styles.mobileListerInfo}>
                <Text numberOfLines={1} style={styles.mobileListerName}>
                  {lister.name}
                </Text>
                {ownerSub ? (
                  <Text numberOfLines={1} style={styles.mobileListerSub}>
                    {ownerSub}
                  </Text>
                ) : null}
              </View>
            </View>
          </Pressable>

          {/* Top-right heart button: positioned absolute over media */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isCardSaved
                ? t("propertyCard.removeFromSaved", { title: property.title })
                : t("propertyCard.saveProperty", { title: property.title })
            }
            onPress={handleSave}
            style={[styles.mobileSaveBtn, webPointer]}
          >
            <Heart
              color={isCardSaved ? colorTokens.saved : colorTokens.ink}
              fill={isCardSaved ? colorTokens.saved : "transparent"}
              size={18}
            />
          </Pressable>

          {adminActions}

          {/* The phone layout had no badge at all, so a sold or rented home
              was indistinguishable from an available one on the surface most
              people browse from. */}
          {mediaBadges}

          {/* 4. In-Card Bottom Action Row (3-column action footer).
              Hidden once the deal has closed: offering to call or message
              about a flat that is already let wastes the reader's time and
              the owner's. The badge above says why the row is gone. */}
          {isClosed ? null : (
          <View style={styles.actionFooter}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("propertyDetail.inquire")}
              onPress={handleInquire}
              style={({ pressed }) => [
                styles.actionBtn,
                webPointer,
                pressed && { backgroundColor: colorTokens.surfaceSunken },
              ]}
            >
              <Mail size={16} color={colorTokens.brandText} strokeWidth={2} />
              <Text style={styles.actionBtnText} {...ACTION_LABEL}>{t("propertyDetail.inquire")}</Text>
            </Pressable>

            <View style={styles.actionDivider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("propertyDetail.call")}
              onPress={handleCall}
              style={({ pressed }) => [
                styles.actionBtn,
                webPointer,
                pressed && { backgroundColor: colorTokens.surfaceSunken },
              ]}
            >
              <Phone size={16} color={colorTokens.brandText} strokeWidth={2} />
              <Text style={styles.actionBtnText} {...ACTION_LABEL}>{t("propertyDetail.call")}</Text>
            </Pressable>

            <View style={styles.actionDivider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("propertyDetail.whatsapp")}
              onPress={handleWhatsApp}
              style={({ pressed }) => [
                styles.actionBtn,
                webPointer,
                pressed && { backgroundColor: colorTokens.surfaceSunken },
              ]}
            >
              <WhatsAppIcon size={16} color={colorTokens.brandText} />
              <Text style={styles.actionBtnText} {...ACTION_LABEL}>{t("propertyDetail.whatsapp")}</Text>
            </Pressable>
          </View>
          )}
        </View>
      </View>
    );
  }

  // ── Feature: photo fills the card, facts overlay it ──────────────────────
  if (isFeature) {
    return (
      <View style={[styles.shell, width ? { width } : null, style]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${property.title}, ${intentLabel}, ${price}`}
          onPress={open}
          style={({ hovered, pressed }: any) => [
            styles.card,
            styles.cardFeature,
            hovered && styles.cardHovered,
            pressed && styles.cardPressed,
            webPointer,
          ]}
        >
          <View style={{ height: mediaHeight, width: "100%", overflow: "hidden" }}>
            {photo ? (
              <>
                <SafeImage
                  source={{ uri: photo }}
                  accessibilityLabel={property.title}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  transition={200}
                />
                {/*
                  0.86 at the base is not a taste choice. White text over a pure-white
                  photo blended with ink at 0.86 still measures ~5:1, so the overlay
                  stays legible on the brightest listing anyone can upload.
                */}
                <LinearGradient
                  colors={["rgba(11,26,23,0)", "rgba(11,26,23,0.45)", "rgba(11,26,23,0.86)"]}
                  locations={[0, 0.5, 1]}
                  style={StyleSheet.absoluteFill}
                />
                {mediaBadges}
                <View style={styles.featureBody}>
                  <Text numberOfLines={1} style={styles.featureLocation}>{location}</Text>
                  <Text numberOfLines={2} style={styles.featureTitle}>{property.title}</Text>
                  <Text style={styles.featurePrice}>
                    {price}
                    {isRent ? <Text style={styles.featurePriceSuffix}>{t("propertyCard.perMonth")}</Text> : null}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.fill}>
                {placeholder}
                {mediaBadges}
              </View>
            )}
          </View>
        </Pressable>
        {saveButton}
        {adminActions}
      </View>
    );
  }

  // ── Standard: photo above a fact block ───────────────────────────────────
  return (
    <View style={[styles.shell, width ? { width } : null, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${property.title}, ${intentLabel}, ${price}`}
        onPress={open}
        style={({ hovered, pressed }: any) => [
          styles.card,
          hovered && styles.cardHovered,
          pressed && styles.cardPressed,
          webPointer,
        ]}
      >
        <View style={[styles.media, { height: mediaHeight }]}>
          {photo ? (
            <SafeImage
              source={{ uri: photo }}
              accessibilityLabel={property.title}
              style={styles.fill}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={200}
            />
          ) : (
            placeholder
          )}
          {mediaBadges}
          <View style={styles.intentTag}>
            <Text style={styles.intentText}>{intentLabel}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.price}>
            {price}
            {isRent && !isPriceOnRequest(property.price) ? <Text style={styles.priceSuffix}>{t("propertyCard.perMonth")}</Text> : null}
          </Text>

          <Text numberOfLines={2} style={styles.title}>{property.title}</Text>

          <View style={styles.locationRow}>
            <MapPin color={colorTokens.muted} size={14} strokeWidth={2} />
            <Text numberOfLines={1} style={styles.location}>{location}</Text>
          </View>

          {specs.beds || specs.baths || specs.area ? (
            <View style={styles.specs}>
              {specs.beds ? (
                <View style={styles.spec}>
                  <BedDouble color={colorTokens.muted} size={15} strokeWidth={2} />
                  <Text style={styles.specText}>{specs.beds}</Text>
                </View>
              ) : null}
              {specs.baths ? (
                <View style={styles.spec}>
                  <Bath color={colorTokens.muted} size={15} strokeWidth={2} />
                  <Text style={styles.specText}>{specs.baths}</Text>
                </View>
              ) : null}
              {specs.area ? (
                <View style={styles.spec}>
                  <LandPlot color={colorTokens.muted} size={15} strokeWidth={2} />
                  <Text style={styles.specText}>{specs.area}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </Pressable>
      {saveButton}
      {adminActions}
    </View>
  );
}

export const PropertyCard = memo(PropertyCardComponent);

const styles = StyleSheet.create({
  // Positioning context so the save button can overlay without nesting inside
  // the card's <button>.
  shell: {
    width: "100%",
    position: "relative",
  },
  // Elevation declared once: a hairline. No shadow underneath it.
  card: {
    width: "100%",
    borderRadius: radius.sm,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colorTokens.divider,
    ...(Platform.select({
      web: { transition: "border-color 0.15s ease" },
      default: {},
    }) as any),
  },
  cardFeature: { borderColor: "transparent" },
  cardHovered: { borderColor: "rgba(11, 26, 23, 0.20)" },
  cardPressed: { opacity: 0.94 },

  fill: { width: "100%", height: "100%" },

  media: {
    position: "relative",
    width: "100%",
    backgroundColor: colorTokens.surfaceSunken,
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colorTokens.surfaceSunken,
  },
  placeholderText: {
    color: colorTokens.muted,
    fontFamily: fonts.medium,
    fontSize: 12,
  },

  badgeRow: {
    position: "absolute",
    top: 12,
    left: 12,
    gap: 6,
    // Stops short of the save button's 34px + 12px gutter.
    right: 58,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  closedBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colorTokens.ink,
  },
  closedBadgeText: {
    color: colorTokens.onInk,
    fontFamily: fonts.semiBold,
    fontSize: 11.5,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colorTokens.infoSurface,
  },
  verifiedText: {
    color: colorTokens.info,
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  saveButton: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 2,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
  },

  intentTag: {
    position: "absolute",
    left: 12,
    bottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
  },
  intentText: {
    color: "#0B1A17",
    fontFamily: fonts.semiBold,
    fontSize: 11.5,
  },

  body: { padding: 16, gap: 5 },
  price: {
    color: "#0F6D55",
    fontFamily: fonts.headingExtraBold,
    fontSize: 20,
    letterSpacing: -0.4,
  },
  priceSuffix: {
    color: colorTokens.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    letterSpacing: 0,
  },
  title: {
    color: "#0B1A17",
    fontFamily: fonts.semiBold,
    fontSize: 15,
    lineHeight: 21,
  },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  location: {
    flex: 1,
    color: colorTokens.muted,
    fontFamily: fonts.regular,
    fontSize: 13.5,
  },
  specs: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
    rowGap: 6,
    marginTop: 11,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
  },
  spec: { flexDirection: "row", alignItems: "center", gap: 5 },
  specText: {
    color: colorTokens.muted,
    fontFamily: fonts.semiBold,
    fontSize: 13.5,
  },

  featureBody: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 16,
    gap: 3,
  },
  featureLocation: {
    color: "rgba(255, 255, 255, 0.82)",
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  featureTitle: {
    color: "#FFFFFF",
    fontFamily: fonts.headingBold,
    fontSize: 17,
    lineHeight: 23,
  },
  featurePrice: {
    marginTop: 3,
    color: "#FFFFFF",
    fontFamily: fonts.headingExtraBold,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  featurePriceSuffix: {
    color: "rgba(255, 255, 255, 0.82)",
    fontFamily: fonts.regular,
    fontSize: 14,
  },

  // ── Mobile Rightmove Pattern Styles ──────────────────────────────────────
  mobileCardShell: {
    width: "100%",
    marginBottom: 16,
  },
  mobileCard: {
    width: "100%",
    position: "relative",
    backgroundColor: colorTokens.surface,
    borderRadius: radius.sm,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  mobileCardBodyPressable: {
    width: "100%",
  },
  mobileMediaContainer: {
    position: "relative",
    width: "100%",
    aspectRatio: 16 / 10,
    backgroundColor: colorTokens.surfaceSunken,
    overflow: "hidden",
  },
  mobileSlide: {
    height: "100%",
  },
  imageCounterBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: "rgba(11, 26, 23, 0.72)",
  },
  // The Verified and Sold badges take the same corner.
  imageCounterBelowBadges: {
    top: 46,
  },
  imageCounterText: {
    color: colorTokens.onInk,
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
  counterDivider: {
    width: 1,
    height: 10,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginHorizontal: 3,
  },
  floorPlanText: {
    color: colorTokens.onInk,
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  mobileSaveBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 3,
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  dotsContainer: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  dotActive: {
    width: 16,
    backgroundColor: colorTokens.surface,
  },
  priceBand: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colorTokens.surfaceSunken,
    // Keeps the band apart from a grey "no photo" placeholder above it.
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
  },
  // Dark green with white type: 6.3:1 (white on the bright brand green fails).
  priceBandVerified: { backgroundColor: colorTokens.brandText, gap: 4, paddingVertical: 12 },
  priceBandLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  priceBandLabel: {
    color: colorTokens.onInk,
    fontFamily: fonts.semiBold,
    fontSize: 11.5,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  priceBandPrice: {
    color: colorTokens.ink,
    fontFamily: fonts.headingExtraBold,
    fontSize: 21,
    letterSpacing: -0.4,
  },
  priceBandPriceVerified: { color: colorTokens.onInk },
  priceBandSuffix: { color: colorTokens.muted, fontFamily: fonts.regular, fontSize: 14, letterSpacing: 0 },
  priceBandSuffixVerified: { color: colorTokens.onInk },
  mobileAddress: {
    color: colorTokens.ink,
    fontFamily: fonts.headingBold,
    fontSize: 15.5,
    lineHeight: 21,
  },
  mobileFactsRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 14, rowGap: 4, marginTop: 2 },
  mobileFact: { flexDirection: "row", alignItems: "center", gap: 5 },
  mobileFactText: { flexShrink: 1, color: colorTokens.ink, fontFamily: fonts.regular, fontSize: 14 },
  mobileBody: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 11,
    gap: 5,
  },
  mobileListerStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
    backgroundColor: colorTokens.surface,
  },
  mobileListerAvatar: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colorTokens.ink,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  mobileListerLogo: {
    backgroundColor: colorTokens.surface,
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  mobileListerInitials: {
    color: colorTokens.onInk,
    fontFamily: fonts.bold,
    fontSize: 13,
    letterSpacing: 0.3,
  },
  mobileListerInfo: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  mobileListerName: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 13.5,
    lineHeight: 18,
  },
  mobileListerSub: {
    color: colorTokens.muted,
    fontFamily: fonts.medium,
    fontSize: 12.5,
    lineHeight: 16,
    fontVariant: ["tabular-nums"],
  },
  mobileRecencyText: {
    color: colorTokens.brandText,
    fontFamily: fonts.medium,
    fontSize: 12,
    marginTop: 2,
  },
  actionFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
    backgroundColor: colorTokens.surface,
  },
  actionBtn: {
    // Each column is as wide as its label needs: equal thirds cut "WhatsApp" off at a large font.
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: "auto",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 4,
    paddingVertical: 12,
    minHeight: layout.touchTarget,
  },
  actionBtnText: {
    color: colorTokens.brandText,
    fontFamily: fonts.semiBold,
    fontSize: 12.5,
    flexShrink: 1,
  },
  actionDivider: {
    width: 1,
    height: 22,
    backgroundColor: colorTokens.divider,
  },
});
