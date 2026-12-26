import { AdminListingActions } from "@/features/property/components/AdminListingActions";
import { callPhone } from "@/lib/phone";
import { SafeImage } from "@/components/SafeImage";
import React, { memo, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import {
  Bath,
  BedDouble,
  Camera,
  Heart,
  LandPlot,
  Lightbulb,
  Mail,
  Maximize2,
  MessageSquare,
  Phone,
  ShieldCheck,
} from "@/components/icons";
import { colorTokens, fonts, radius, webPointer } from "@/theme";
import { cdnImage } from "@/lib/cloudinaryImage";
import { ListingLinkText } from "@/components/ListingLinkText";
import { isMessSubtype, listingPath } from "@/lib/listingPath";
import { isSafeLinkUrl, openExternalUrl } from "@/lib/safeUrl";
import {
  formatLocalizedNumber,
  formatLocalizedPrice,
  isPriceOnRequest,
  translateAreaUnit,
  useTranslation,
  effectiveListingStatus,
} from "@/i18n";
import type { Property } from "@/features/property/types/property";
import { contactPhone, listerDisplay, listerInitials, whatsappUrl } from "@/features/property/utils/lister";
import { listingPhotos } from "@/features/property/utils/listingMedia";
import { listingAddress, localizedListingTypeName } from "@/features/property/utils/typeName";
import { trackContactOwner } from "@/lib/analytics";
import { isBillboardSubtype, showsVerified } from "@/features/billboard/billboard";
import { billboardCardText } from "@/features/billboard/billboardText";
import { webImageProps } from "@/lib/webImageProps";

export interface ResultListingCardProps {
  property: Property;
  saved: boolean;
  onSave: (property: Property) => void;
  /** Narrower photo column, for tablet widths. */
  compact?: boolean;
  /** Highlighted while its pin is selected on the map. */
  highlighted?: boolean;
  /** The first result: its main photo is likely the LCP, so it loads eagerly at high priority. */
  priority?: boolean;
}

const MEDIA_HEIGHT = 268;


/**
 * One search result on a wide screen: a photo collage on the left with the
 * price under it, and on the right the address, the key facts, a short
 * description and the owner's contact row. On phones the results use
 * PropertyCard instead, which stacks the same facts under the photo.
 */
function ResultListingCardComponent({
  property,
  saved,
  onSave,
  compact,
  highlighted,
  priority = false,
}: ResultListingCardProps) {
  const { t, language } = useTranslation();

  const images = useMemo(() => listingPhotos(property.media), [property.media]);
  const photoCount = property._count?.media ?? images.length;

  // "Contact for price" is words, so a "/mo" after it would be nonsense.
  const showPerMonth = property.listing_type === "rent" && !isPriceOnRequest(property.price);
  const price = formatLocalizedPrice(property.price, property.price_currency || "BDT", language);

  const amenities = (property.amenities ?? {}) as Record<string, unknown>;
  const positive = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const beds = positive(property.bedrooms ?? amenities.bedrooms);
  const baths = positive(property.bathrooms ?? amenities.bathrooms);
  const board = billboardCardText(property, t, language);
  const size = board?.size ?? (property.area_size
    ? `${formatLocalizedNumber(property.area_size.toLocaleString("en-BD"), language)} ${translateAreaUnit(property.area_unit, language)}`
    : null);
  const typeName = localizedListingTypeName(property, language);

  const address = listingAddress(property) ?? t("propertyCard.locationUnavailable");

  // Read once on mount (a lazy initial state), so rendering stays pure.
  const [now] = useState(() => Date.now());
  const recency = useMemo(() => {
    const raw = property.published_at || property.created_at;
    if (!raw) return null;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return null;
    const days = Math.floor((now - date.getTime()) / 86_400_000);
    if (days <= 0) return t("propertyCard.addedToday");
    return t("propertyCard.addedDate", {
      date: date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    });
  }, [property.published_at, property.created_at, t, language, now]);

  const lister = listerDisplay(property.user, t("search.results.owner"));
  const verified = showsVerified(property);
  const ownerName = lister.name;
  // A mess lister's number is shown only after a signed-in, rate-limited reveal on
  // the listing's own page (PRD D6), never on a search card.
  const isMess = isMessSubtype(property.subtype);
  const ownerPhone = isMess ? null : contactPhone(property);
  const whatsappLink = isMess
    ? null
    : whatsappUrl(property.whatsapp_number, t("search.results.whatsappMessage", { title: property.title }));
  const initials = listerInitials(lister.name);
  // Under the name: the number to ring, else what the lister is. A company is
  // never called the owner.
  const ownerSub =
    ownerPhone ??
    // A billboard may be listed by someone who does not own it, so it claims neither.
    (lister.isCompany || isBillboardSubtype(property.subtype)
      ? null
      : verified
      ? t("search.results.verifiedListing")
      : t("search.results.directOwner"));

  const open = () => {
    if (property.id) router.push(listingPath(property) as never);
  };

  const chat = () => {
    trackContactOwner({
      propertyId: property.id,
      method: "whatsapp",
    });
    if (whatsappLink && isSafeLinkUrl(whatsappLink)) openExternalUrl(whatsappLink);
  };

  const call = () => {
    if (!ownerPhone) return open();
    trackContactOwner({
      propertyId: property.id,
      method: "call",
    });
    void callPhone(ownerPhone);
  };

  const photo = (uri: string, w: number, h: number, style: object, label: string, main = false) => (
    <SafeImage
      source={{ uri: cdnImage(uri, w, h) }}
      accessibilityLabel={label}
      style={style}
      contentFit="cover"
      cachePolicy="memory-disk"
      priority={main && priority ? "high" : "normal"}
      {...webImageProps(main && priority ? { fetchPriority: "high", loading: "eager" } : { loading: "lazy" })}
    />
  );

  // A verified listing is the featured kind: its photos make a collage (one
  // large, two stacked beside it) over a dark price band. Every other listing
  // shows two photos side by side over a light band.
  const featured = verified;
  const collage = featured && images.length >= 3 && !compact;
  const pair = !collage && images.length >= 2 && !compact;
  const media = (
    <View style={styles.mediaFrame}>
      {images.length === 0 ? (
        <View style={styles.placeholder}>
          <LandPlot color={colorTokens.subtle} size={30} />
          <Text style={styles.placeholderText}>{t("propertyCard.noPhoto")}</Text>
        </View>
      ) : pair ? (
        <View style={styles.collage}>
          {photo(images[0], 600, MEDIA_HEIGHT * 2, styles.pairPhoto, property.title, true)}
          {photo(images[1], 600, MEDIA_HEIGHT * 2, styles.pairPhoto, `${property.title} 2`)}
        </View>
      ) : collage ? (
        <View style={styles.collage}>
          {photo(images[0], 900, MEDIA_HEIGHT * 2, styles.collageMain, property.title, true)}
          <View style={styles.collageSide}>
            {photo(images[1], 420, MEDIA_HEIGHT, styles.collageThumb, `${property.title} 2`)}
            {photo(images[2], 420, MEDIA_HEIGHT, styles.collageThumb, `${property.title} 3`)}
          </View>
        </View>
      ) : (
        photo(images[0], 900, MEDIA_HEIGHT * 2, styles.fill, property.title, true)
      )}

      {images.length > 0 ? (
        <View style={styles.photoBadge} pointerEvents="none">
          <Camera color={colorTokens.onInk} size={13} strokeWidth={2.2} />
          <Text style={styles.photoBadgeText}>
            {formatLocalizedNumber(Math.max(photoCount, images.length), language)}
          </Text>
        </View>
      ) : null}
    </View>
  );

  const closedStatus = effectiveListingStatus(property.status, property.listing_type);
  const isClosed = closedStatus === "sold" || closedStatus === "rented";
  const closedLabel =
    closedStatus === "rented"
      ? t("availability.rented")
      : closedStatus === "sold"
      ? t("availability.sold")
      : null;

  return (
    <View style={[styles.card, highlighted && styles.cardHighlighted]}>
      {/* A closed listing says so before anything else: this card now shows up
          inside /buy and /rent, where the page title no longer tells you. */}
      {closedLabel ? (
        <View style={styles.closedRibbon}>
          <Text style={styles.closedRibbonText}>{closedLabel.toUpperCase()}</Text>
        </View>
      ) : null}

      {/* Verified listings get a strip across the top, the way a promoted one would. */}
      {!closedLabel && verified ? (
        <View style={styles.ribbon}>
          <ShieldCheck color={colorTokens.onBrand} size={14} strokeWidth={2.4} />
          <Text style={styles.ribbonText}>{t("search.results.verifiedListing").toUpperCase()}</Text>
        </View>
      ) : null}

      <View style={styles.row}>
        {/* Photo column, with the price under the photos */}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t("search.results.openListing", { title: property.title })}
          onPress={open}
          style={[styles.mediaCol, compact && styles.mediaColCompact, webPointer]}
        >
          {media}
          <AdminListingActions property={property} top={12} />
          <View style={[styles.priceBand, featured && styles.priceBandFeatured]}>
            <Text style={[styles.priceText, featured && styles.priceTextFeatured]}>
              {price}
              {showPerMonth ? (
                <Text style={[styles.priceSuffix, featured && styles.priceSuffixFeatured]}>
                  {" "}
                  {t("propertyCard.perMonth")}
                </Text>
              ) : null}
            </Text>
          </View>
        </Pressable>

        {/* Details column */}
        <View style={styles.detailCol}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={t("search.results.openListing", { title: property.title })}
            onPress={open}
            style={({ hovered }: any) => [styles.detailBody, webPointer, hovered && styles.detailHover]}
          >
            <ListingLinkText href={listingPath(property)} numberOfLines={2} style={styles.address}>
              {address}
            </ListingLinkText>

            <View style={styles.factsRow}>
              {typeName ? <Text style={styles.typeText}>{typeName}</Text> : null}
              {beds !== null ? (
                <View style={styles.fact}>
                  <BedDouble color={colorTokens.body} size={17} strokeWidth={1.9} />
                  <Text style={styles.factText}>{formatLocalizedNumber(beds, language)}</Text>
                </View>
              ) : null}
              {baths !== null ? (
                <View style={styles.fact}>
                  <Bath color={colorTokens.body} size={17} strokeWidth={1.9} />
                  <Text style={styles.factText}>{formatLocalizedNumber(baths, language)}</Text>
                </View>
              ) : null}
              {size ? (
                <View style={styles.fact}>
                  <Maximize2 color={colorTokens.body} size={15} strokeWidth={1.9} />
                  <Text style={styles.factText}>{size}</Text>
                </View>
              ) : null}
              {board?.lighting ? (
                <View style={styles.fact}>
                  <Lightbulb color={colorTokens.body} size={16} strokeWidth={1.9} />
                  <Text style={styles.factText}>{board.lighting}</Text>
                </View>
              ) : null}
            </View>

            <Text numberOfLines={1} style={styles.title}>
              {property.title}
            </Text>

            {property.description ? (
              <Text numberOfLines={compact ? 2 : 3} style={styles.description}>
                {property.description}
              </Text>
            ) : null}

            <View style={styles.spacer} />

            {recency ? (
              <Text numberOfLines={1} style={styles.recency}>
                {t("search.results.addedBy", { recency, name: ownerName })}
              </Text>
            ) : null}
          </Pressable>

          {/* Contact row: siblings of the link above, never inside it. */}
          <View style={styles.contactRow}>
            <View style={styles.owner}>
              {/* An agent's logo or an owner's photo; initials when there is none. */}
              <View style={[styles.avatar, lister.logoUrl ? styles.avatarLogo : null]}>
                {lister.logoUrl ? (
                  <Image
                    source={{ uri: lister.logoUrl }}
                    accessibilityLabel={ownerName}
                    style={styles.fill}
                    contentFit="contain"
                  />
                ) : (
                  <Text style={styles.avatarText}>{initials || "H"}</Text>
                )}
              </View>
              <View style={styles.ownerText}>
                <Text numberOfLines={1} style={styles.ownerName}>
                  {ownerName}
                </Text>
                {ownerSub ? (
                  <Text numberOfLines={1} style={styles.ownerSub}>
                    {ownerSub}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.actions}>
              {/* Contact is gone on a closed listing; Save stays, because
                  keeping a sold comparable for price reference is a reason
                  to be on this card at all. */}
              {!isClosed && whatsappLink ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("search.results.whatsapp")}
                  onPress={chat}
                  style={({ hovered }: any) => [styles.iconBtn, hovered && styles.iconBtnHover, webPointer]}
                >
                  <MessageSquare color={colorTokens.ink} size={17} strokeWidth={2} />
                </Pressable>
              ) : null}
              {!isClosed && ownerPhone ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("search.results.call")}
                  onPress={call}
                  style={({ hovered }: any) => [styles.iconBtn, hovered && styles.iconBtnHover, webPointer]}
                >
                  <Phone color={colorTokens.ink} size={17} strokeWidth={2} />
                </Pressable>
              ) : null}
              {!isClosed ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("search.results.email")}
                onPress={open}
                style={({ hovered }: any) => [styles.saveBtn, hovered && styles.iconBtnHover, webPointer]}
              >
                <Mail color={colorTokens.ink} size={17} strokeWidth={2} />
                <Text style={styles.saveText}>{t("search.results.email")}</Text>
              </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  saved
                    ? t("propertyCard.removeFromSaved", { title: property.title })
                    : t("propertyCard.saveProperty", { title: property.title })
                }
                onPress={() => onSave(property)}
                style={({ hovered }: any) => [styles.saveBtn, hovered && styles.iconBtnHover, webPointer]}
              >
                <Heart
                  color={saved ? colorTokens.saved : colorTokens.ink}
                  fill={saved ? colorTokens.saved : "transparent"}
                  size={17}
                />
                <Text style={styles.saveText}>
                  {saved ? t("propertyCard.saved") : t("propertyCard.save")}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

export const ResultListingCard = memo(ResultListingCardComponent);

const styles = StyleSheet.create({
  closedRibbon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colorTokens.ink,
  },
  closedRibbonText: {
    color: colorTokens.onInk,
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.5,
    lineHeight: 16,
  },
  card: {
    width: "100%",
    backgroundColor: colorTokens.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colorTokens.divider,
    overflow: "hidden",
  },
  cardHighlighted: {
    borderColor: colorTokens.brand,
    borderWidth: 2,
  },
  ribbon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: colorTokens.brand,
  },
  ribbonText: {
    color: colorTokens.onBrand,
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.6,
  },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  mediaCol: {
    width: "56%",
  },
  mediaColCompact: {
    width: "46%",
  },
  mediaFrame: {
    height: MEDIA_HEIGHT,
    backgroundColor: colorTokens.surfaceSunken,
    position: "relative",
    overflow: "hidden",
  },
  fill: {
    width: "100%",
    height: "100%",
  },
  collage: {
    flex: 1,
    flexDirection: "row",
    gap: 2,
  },
  collageMain: {
    flex: 2,
    height: "100%",
  },
  collageSide: {
    flex: 1,
    gap: 2,
  },
  collageThumb: {
    flex: 1,
    width: "100%",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  placeholderText: {
    color: colorTokens.muted,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  photoBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.xs,
    backgroundColor: "rgba(11, 26, 23, 0.72)",
  },
  photoBadgeText: {
    color: colorTokens.onInk,
    fontFamily: fonts.semiBold,
    fontSize: 12,
  },
  pairPhoto: {
    flex: 1,
    height: "100%",
  },
  priceBand: {
    backgroundColor: colorTokens.surfaceSunken,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  priceBandFeatured: {
    backgroundColor: colorTokens.ink,
  },
  priceText: {
    color: colorTokens.ink,
    fontFamily: fonts.extraBold,
    fontSize: 20,
  },
  priceTextFeatured: {
    color: colorTokens.onInk,
  },
  priceSuffix: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colorTokens.muted,
  },
  priceSuffixFeatured: {
    color: "rgba(255, 255, 255, 0.8)",
  },
  detailCol: {
    flex: 1,
    minWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: colorTokens.divider,
  },
  detailBody: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 10,
    gap: 8,
  },
  detailHover: {
    backgroundColor: colorTokens.surfaceSunken,
  },
  address: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 22,
  },
  factsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: 16,
    rowGap: 4,
  },
  typeText: {
    color: colorTokens.body,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  fact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  factText: {
    color: colorTokens.body,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  title: {
    color: colorTokens.ink,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  description: {
    color: colorTokens.body,
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  spacer: {
    flexGrow: 1,
    minHeight: 4,
  },
  recency: {
    color: colorTokens.brandText,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 10,
    rowGap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
  },
  // Wide enough for a full 11-digit number: when the actions do not fit beside it,
  // they wrap to their own line instead of squeezing the number into an ellipsis.
  owner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
    minWidth: 170,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: radius.xs,
    backgroundColor: colorTokens.ink,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarLogo: {
    backgroundColor: colorTokens.surface,
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  avatarText: {
    color: colorTokens.onInk,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  ownerText: {
    flexShrink: 1,
    minWidth: 0,
  },
  ownerName: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  ownerSub: {
    color: colorTokens.muted,
    fontFamily: fonts.regular,
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: "auto",
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnHover: {
    backgroundColor: colorTokens.surfaceSunken,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 38,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
  },
  saveText: {
    color: colorTokens.ink,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
});
