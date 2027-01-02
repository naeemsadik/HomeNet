import type { RefObject } from "react";
import { AlertCircle, Camera, Trash2, Video } from "@/components/icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";
import { usePropertyWizardStore } from "../../stores/propertyWizardStore";
import { MediaQualityTips } from "../MediaQualityTips";
import { LowResHint, LowResNote } from "../LowResNote";
import { MediaLabel, PhotoRequiredNote } from "../PhotoRequirement";
import { photoCount } from "../../utils/photoRule";
import { styles } from "../../screens/PropertyCreateWizard.styles";

type WizardMediaStepProps = {
  isUploading: boolean;
  onPickMedia: (mediaType: "image" | "video") => Promise<void>;
  onDeleteMedia: (mediaId: string) => Promise<void>;
  /** Next or Submit was pressed with too few photos: say why under the photos. */
  photoMissing?: boolean;
  /** Counts those presses, so each one scrolls back to the note. */
  photoPrompt?: number;
  /** The note, so the app can scroll to it. */
  photoNoteRef?: RefObject<View | null>;
};

/** Step 4: photos and video. */
export function WizardMediaStep({ isUploading, onPickMedia, onDeleteMedia, photoMissing = false, photoPrompt = 0, photoNoteRef }: WizardMediaStepProps) {
  const { t, language } = useTranslation();
  const store = usePropertyWizardStore();

  return (
    <View style={styles.stepFormBody}>
      <MediaQualityTips />
      <MediaLabel kind="photos" style={styles.formLabel} />
      <View style={styles.mediaGrid}>
        {store.media.filter((media) => media.mediaType === "image").map((media, idx) => (
          <View key={media.id} style={[styles.mediaCard, media.failed && failedStyles.card]}>
            <Image source={{ uri: media.url }} style={[styles.mediaImg, media.failed && failedStyles.dim]} />
            {media.failed ? (
              <View accessibilityLabel={t("wizard.upload.failedBadge")} style={failedStyles.badge}>
                <AlertCircle color={colorTokens.onDanger} size={12} strokeWidth={2.5} />
                <Text style={failedStyles.badgeText}>{t("wizard.upload.failedBadge")}</Text>
              </View>
            ) : media.lowRes ? (
              <LowResNote index={idx + 1} />
            ) : null}
            {idx === 0 ? (
              // Above the low-resolution strip, which spans the foot of the photo.
              <View style={[styles.coverBadge, media.lowRes && !media.failed && coverAboveNote]}>
                <Text style={styles.coverBadgeText}>{t("wizard.media.coverBadge")}</Text>
              </View>
            ) : null}
            <Pressable
              accessibilityLabel={t("wizard.media.removeImageAria", { index: formatLocalizedNumber(idx + 1, language) })}
              accessibilityRole="button"
              onPress={() => void onDeleteMedia(media.id)}
              style={[styles.removeMediaButton, webPointer]}
            >
              <Trash2 color="#FFFFFF" size={14} />
            </Pressable>
          </View>
        ))}

        <Pressable
          disabled={isUploading}
          onPress={() => void onPickMedia("image")}
          style={({ pressed }) => [styles.addMediaCard, webPointer, pressed && styles.pressed]}
        >
          {isUploading ? (
            <ActivityIndicator color="#04cf92" />
          ) : (
            <Camera color="#5C6B66" size={28} />
          )}
          <Text style={styles.addMediaText}>{t("wizard.media.addImage")}</Text>
        </Pressable>
      </View>
      <PhotoRequiredNote count={photoCount(store.media)} attempt={photoPrompt} noteRef={photoNoteRef} show={photoMissing} />
      <LowResHint show={store.media.some((media) => media.mediaType === "image" && media.lowRes)} />
      <Text style={styles.uploadHint}>{t("wizard.media.uploadHintImages")}</Text>

      <View style={{ marginTop: 16 }}>
        <MediaLabel kind="video" style={[styles.formLabel, videoStyles.label]} />
        {store.media.filter((media) => media.mediaType === "video").map((media, idx) => (
          <View key={media.id} style={[styles.uploadedVideoRow, videoStyles.row]}>
            <Video color="#04cf92" size={20} />
            <Text numberOfLines={1} selectable style={styles.uploadedVideoText}>{media.name || t("wizard.media.videoLabel")}</Text>
            {media.failed ? <Text style={failedStyles.inlineText}>{t("wizard.upload.failedBadge")}</Text> : null}
            <Pressable
              accessibilityLabel={t("listingMedia.removeVideoAria", { index: formatLocalizedNumber(idx + 1, language) })}
              accessibilityRole="button"
              onPress={() => void onDeleteMedia(media.id)}
              style={[videoStyles.remove, webPointer]}
            >
              <Trash2 color="#D4183D" size={17} />
            </Pressable>
          </View>
        ))}
        <Pressable
          disabled={isUploading}
          accessibilityRole="button"
          onPress={() => void onPickMedia("video")}
          style={styles.videoDropzone}
        >
          <Video color="#5C6B66" size={24} />
          <Text style={styles.videoDropzoneText}>{t("wizard.media.uploadVideo")}</Text>
        </Pressable>
        <Text style={styles.uploadHint}>{t("wizard.media.uploadHintVideos")}</Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>{t("wizard.media.virtualTourLabel")}</Text>
        <TextInput
          autoCapitalize="none"
          keyboardType="url"
          onChangeText={store.setVirtualTourUrl}
          placeholder={t("wizard.media.virtualTourPlaceholder")}
          placeholderTextColor="#899790"
          style={styles.formInput}
          value={store.virtualTourUrl}
        />
      </View>
    </View>
  );
}

const coverAboveNote = { bottom: 28 };

const videoStyles = StyleSheet.create({
  label: { marginBottom: 8 },
  row: { paddingVertical: 0, paddingRight: 0 },
  remove: { width: layout.touchTarget, height: layout.touchTarget, alignItems: "center", justifyContent: "center" },
});

const failedStyles = StyleSheet.create({
  card: { borderWidth: 1.5, borderColor: colorTokens.errorText },
  dim: { opacity: 0.55 },
  badge: {
    position: "absolute",
    left: 6,
    bottom: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colorTokens.errorText,
  },
  badgeText: { color: colorTokens.onDanger, fontFamily: fonts.semiBold, fontSize: 11, lineHeight: 15 },
  inlineText: { color: colorTokens.errorText, fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 16 },
});
