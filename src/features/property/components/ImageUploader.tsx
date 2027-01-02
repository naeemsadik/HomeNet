import React from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { notify } from "@/lib/alert";
import { checkPickedMedia, isTooLargeAfterPrep, prepareImageForUpload } from "@/lib/imagePrep";
import { isLowResolution } from "@/lib/photoResolution";
import { LowResHint, LowResNote } from "./LowResNote";
import { MediaLabel } from "./PhotoRequirement";
import { MIN_PHOTOS } from "../utils/photoRule";
import { showToast } from "@/lib/toast";
import * as ImagePicker from "expo-image-picker";
import { Camera, Trash2, Plus } from "@/components/icons";
import { colorTokens, fonts, layout, webPointer } from "@/theme";

/** `lowRes`: picked under 800px on its longest side; the photo still uploads. */
export type UploaderImage = { uri: string; file?: Blob | File; lowRes?: boolean };

interface ImageUploaderProps {
  images: UploaderImage[];
  onAdd: (images: UploaderImage[]) => void;
  onRemove: (index: number) => void;
  maxImages?: number;
  /** No photo can be removed below the minimum: a live listing must keep that many while it is reviewed. */
  keepMinimum?: boolean;
}

export function ImageUploader({ images, onAdd, onRemove, maxImages = 10, keepMinimum = false }: ImageUploaderProps) {
  const { t, language } = useTranslation();
  const locked = keepMinimum && images.length <= MIN_PHOTOS;

  const handlePick = async () => {
    // No permission request: the system photo picker needs none. On Android 11-12 the
    // request asked for WRITE_EXTERNAL_STORAGE, which cannot be granted there, and
    // blocked every upload.
    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      notify(t("wizard.media.limitReachedTitle"), t("wizard.media.limitReachedDesc", { count: maxImages }));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: Math.min(remaining, 5),
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.length) return;

    // The same checks as the listing form: type and size first, then each
    // photo is scaled down so a weak connection can carry it.
    const accepted = result.assets.filter((asset) => !checkPickedMedia({ ...asset, file: asset.file ?? undefined }, "image"));
    if (accepted.length < result.assets.length) {
      showToast(t("wizard.upload.skippedInvalid", { count: result.assets.length - accepted.length }));
    }
    if (!accepted.length) return;

    const newImages = await Promise.all(
      accepted.map(async (asset) => {
        const prepared = await prepareImageForUpload({ ...asset, file: asset.file ?? undefined });
        if (isTooLargeAfterPrep(prepared)) return null;
        const lowRes = isLowResolution(asset.width, asset.height);
        if (prepared instanceof Blob) return { uri: asset.uri, file: prepared, lowRes };
        // The phone gives a file path; the edit flow uploads a Blob.
        try {
          const blob = await (await fetch(prepared.uri)).blob();
          return { uri: asset.uri, file: blob, lowRes };
        } catch {
          return { uri: asset.uri, file: undefined, lowRes };
        }
      }),
    );

    const ready = newImages.filter((image): image is NonNullable<typeof image> => image !== null);
    // Still over the limit after scaling down (very rare): say so rather than drop it silently.
    if (ready.length < newImages.length) {
      showToast(t("wizard.upload.skippedInvalid", { count: newImages.length - ready.length }));
    }
    if (ready.length) onAdd(ready);
  };

  return (
    <View style={styles.container}>
      <MediaLabel kind="photos" style={styles.label} />
      <Text style={styles.hint}>{t("wizard.media.imagesCountHint", {
        max: formatLocalizedNumber(maxImages, language),
        current: formatLocalizedNumber(images.length, language),
      })}</Text>
      {locked ? <Text style={styles.hint}>{t("wizard.media.keepMinimumHint", { min: formatLocalizedNumber(MIN_PHOTOS, language) })}</Text> : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollArea}>
        <View style={styles.imageRow}>
          {images.map((img, index) => (
            <View key={`${img.uri}-${index}`} style={styles.imageWrap}>
              <Image source={{ uri: img.uri }} style={styles.image} />
              {img.lowRes ? <LowResNote index={index + 1} /> : null}
              {locked ? null : (
                <Pressable
                  onPress={() => onRemove(index)}
                  style={[styles.removeTarget, webPointer]}
                  accessibilityRole="button"
                  accessibilityLabel={t("wizard.media.removeImageAria", { index: formatLocalizedNumber(index + 1, language) })}
                >
                  <View style={styles.removeBtn}>
                    <Trash2 color={colorTokens.textInverse} size={14} />
                  </View>
                </Pressable>
              )}
            </View>
          ))}
          {images.length < maxImages ? (
            <Pressable
              onPress={handlePick}
              style={styles.addBtn}
              accessibilityLabel={t("wizard.media.addImagesAria")}
            >
              <Plus color={colorTokens.textMuted} size={24} />
              <Camera color={colorTokens.textMuted} size={16} />
              <Text style={styles.addBtnText}>{t("wizard.media.addBtn")}</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
      <LowResHint show={images.some((image) => image.lowRes)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colorTokens.textPrimary,
    marginBottom: 4,
  },
  hint: {
    fontSize: 11,
    fontFamily: fonts.regular,
    color: colorTokens.textMuted,
    marginBottom: 10,
  },
  scrollArea: {
    marginBottom: 4,
  },
  imageRow: {
    flexDirection: "row",
    gap: 10,
  },
  imageWrap: {
    position: "relative",
    width: 110,
    height: 110,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  // The badge stays small; the area that takes the tap is a full target (the web ignores hitSlop).
  removeTarget: {
    position: "absolute",
    top: 0,
    right: 0,
    width: layout.touchTarget,
    height: layout.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  removeBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colorTokens.error,
  },
  addBtn: {
    width: 110,
    height: 110,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colorTokens.divider,
    backgroundColor: colorTokens.backgroundAlt,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  addBtnText: {
    fontSize: 11,
    fontFamily: fonts.semiBold,
    color: colorTokens.textMuted,
  },
});
