import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Camera, ChevronDown, RotateCcw } from "@/components/icons";
import { IfPermitted } from "@/components/IfPermitted";
import { SafeRNImage } from "@/components/SafeImage";
import { PropertyVideos } from "@/features/property/components/PropertyVideos";
import { listingPhotos, listingVideos } from "@/features/property/utils/listingMedia";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { cdnImage } from "@/lib/cloudinaryImage";
import { getAdminPropertyById } from "@/services/propertyApi";
import { colorTokens, fontTokens, radius, webPointer } from "@/theme";

type PropertyAdminMediaProps = { id: string; title: string; count?: number };

/**
 * Everything the seller uploaded, so a moderator can watch a video before approving it. The
 * admin list sends photos only, so the full set is read from the listing when this is opened.
 */
export function PropertyAdminMedia(props: PropertyAdminMediaProps) {
  return (
    <IfPermitted permission="manage_properties">
      <MediaReview {...props} />
    </IfPermitted>
  );
}

function MediaReview({ id, title, count }: PropertyAdminMediaProps) {
  const { t, language } = useTranslation();
  const [open, setOpen] = useState(false);
  const total = count === undefined ? "" : ` (${formatLocalizedNumber(count, language)})`;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel={`${t("listingMedia.review")}${total}: ${title}`}
        accessibilityRole="button"
        aria-expanded={open}
        onPress={() => setOpen((value) => !value)}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed, webPointer]}
      >
        <Camera color={colorTokens.textPrimary} size={14} strokeWidth={2} />
        <Text style={styles.toggleText}>{`${t("listingMedia.review")}${total}`}</Text>
        <View style={open && styles.flipped}>
          <ChevronDown color={colorTokens.textMuted} size={16} strokeWidth={2} />
        </View>
      </Pressable>
      {open ? <MediaPanel id={id} title={title} /> : null}
    </View>
  );
}

function MediaPanel({ id, title }: { id: string; title: string }) {
  const { t, language } = useTranslation();
  // The queue stays mounted under a listing opened from it; its video must not play on there.
  const isFocused = useIsFocused();
  const { data, isError, isFetching, refetch } = useQuery({
    // Under the list's key, so approving or editing a listing refreshes this too.
    queryKey: ["admin", "properties", "media", id],
    queryFn: async () => (await getAdminPropertyById(id)).data?.media ?? [],
  });

  if (!data) {
    return isError && !isFetching ? (
      <View style={styles.notice}>
        <Text accessibilityRole="alert" style={styles.noticeText}>{t("listingMedia.loadFailed")}</Text>
        <Pressable
          accessibilityLabel={t("listingMedia.retry")}
          accessibilityRole="button"
          onPress={() => void refetch()}
          style={({ pressed }) => [styles.toggle, pressed && styles.pressed, webPointer]}
        >
          <RotateCcw color={colorTokens.textPrimary} size={14} strokeWidth={2} />
          <Text style={styles.toggleText}>{t("listingMedia.retry")}</Text>
        </Pressable>
      </View>
    ) : (
      <ActivityIndicator accessibilityLabel={t("listingMedia.loading")} color={colorTokens.brand} style={styles.loading} />
    );
  }

  const photos = listingPhotos(data);
  const videos = listingVideos(data);
  if (!photos.length && !videos.length) return <Text style={styles.noticeText}>{t("listingMedia.none")}</Text>;
  const amount = (n: number, one: "photoOne" | "videoOne", many: "photoMany" | "videoMany") =>
    t(`listingMedia.${n === 1 ? one : many}`, { count: formatLocalizedNumber(n, language) });

  return (
    <View style={styles.panel}>
      {videos.length ? (
        <>
          <Text style={styles.heading}>{amount(videos.length, "videoOne", "videoMany")}</Text>
          <View style={styles.videos}>
            <PropertyVideos active={isFocused} media={data} title={title} />
          </View>
        </>
      ) : null}
      {photos.length ? (
        <>
          <Text style={styles.heading}>{amount(photos.length, "photoOne", "photoMany")}</Text>
          <View style={styles.photos}>
            {photos.map((url, index) => (
              <SafeRNImage
                key={url}
                accessibilityLabel={t("listingMedia.photoLabel", { index: formatLocalizedNumber(index + 1, language), title })}
                source={{ uri: cdnImage(url, 320) }}
                style={styles.photo}
              />
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  toggle: {
    alignSelf: "flex-start",
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.backgroundAlt,
  },
  toggleText: { color: colorTokens.textPrimary, fontFamily: fontTokens.semiBold, fontSize: 13 },
  flipped: { transform: [{ rotate: "180deg" }] },
  pressed: { opacity: 0.75 },
  loading: { alignSelf: "flex-start", padding: 12 },
  notice: { gap: 8 },
  noticeText: { color: colorTokens.textSecondary, fontFamily: fontTokens.regular, fontSize: 13, lineHeight: 20 },
  panel: { gap: 10 },
  heading: { color: colorTokens.textPrimary, fontFamily: fontTokens.semiBold, fontSize: 13, lineHeight: 20 },
  videos: { width: "100%", maxWidth: 560 },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photo: { width: 132, height: 99, borderRadius: radius.md, backgroundColor: colorTokens.backgroundAlt },
});
