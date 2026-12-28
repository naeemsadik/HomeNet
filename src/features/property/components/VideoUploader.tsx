import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Trash2, Video } from "@/components/icons";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { MediaLabel } from "./PhotoRequirement";
import { videoPoster } from "@/lib/cloudinaryImage";
import { checkPickedMedia } from "@/lib/imagePrep";
import type { UploadInput } from "@/services/upload";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";

/** The API keeps at most three videos per listing. */
export const MAX_VIDEOS = 3;

export type FormVideo = { uri: string; name?: string; file?: UploadInput };

type VideoUploaderProps = {
  videos: FormVideo[];
  onAdd: (video: FormVideo) => void;
  onRemove: (index: number) => void;
  /** The only video cannot be removed: a live listing with no photo must keep it. */
  keepLast?: boolean;
};

/** The videos of a listing being edited. Files go up as picked; only photos are ever re-encoded. */
export function VideoUploader({ videos, onAdd, onRemove, keepLast = false }: VideoUploaderProps) {
  const { t, language } = useTranslation();
  const [problem, setProblem] = useState<string | null>(null);

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["videos"] });
    const asset = result.canceled ? undefined : result.assets[0];
    if (!asset) return;
    const refused = checkPickedMedia({ ...asset, file: asset.file ?? undefined }, "video");
    if (refused) {
      setProblem(t(refused === "videoSize" ? "wizard.validation.videoSizeLimit" : "wizard.validation.videosAllowed"));
      return;
    }
    setProblem(null);
    onAdd({
      uri: asset.uri,
      name: asset.fileName ?? undefined,
      file: asset.file ?? { uri: asset.uri, name: asset.fileName || "property.mp4", type: asset.mimeType || "video/mp4" },
    });
  };

  return (
    <View style={styles.container}>
      <MediaLabel kind="video" style={styles.label} />
      <Text style={styles.hint}>{t("wizard.media.uploadHintVideos")}</Text>
      {videos.map((video, index) => {
        const number = formatLocalizedNumber(index + 1, language);
        // Only a saved video has a still; one just picked is named by its file.
        const still = videoPoster(video.uri, 160);
        return (
          <View key={`${video.uri}-${index}`} style={styles.row}>
            {still ? (
              <Image accessibilityIgnoresInvertColors source={{ uri: still }} style={styles.still} />
            ) : (
              <Video color={colorTokens.brandText} size={20} />
            )}
            <Text numberOfLines={1} style={styles.name}>{video.name || t("listingMedia.videoNumber", { index: number })}</Text>
            {keepLast && videos.length === 1 ? null : (
              <Pressable
                accessibilityLabel={t("listingMedia.removeVideoAria", { index: number })}
                accessibilityRole="button"
                onPress={() => onRemove(index)}
                style={({ pressed }) => [styles.remove, webPointer, pressed && styles.pressed]}
              >
                <Trash2 color={colorTokens.errorText} size={18} />
              </Pressable>
            )}
          </View>
        );
      })}
      {videos.length < MAX_VIDEOS ? (
        <Pressable
          accessibilityLabel={t("wizard.media.uploadVideo")}
          accessibilityRole="button"
          onPress={() => void pick()}
          style={({ pressed }) => [styles.add, webPointer, pressed && styles.pressed]}
        >
          <Video color={colorTokens.textMuted} size={20} />
          <Text style={styles.addText}>{t("wizard.media.uploadVideo")}</Text>
        </Pressable>
      ) : null}
      {problem ? <Text accessibilityRole="alert" style={styles.problem}>{problem}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8, marginBottom: 16 },
  label: { color: colorTokens.textPrimary, fontFamily: fonts.bold, fontSize: 12 },
  hint: { color: colorTokens.textMuted, fontFamily: fonts.regular, fontSize: 12, lineHeight: 18 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 12,
    borderRadius: radius.md,
    backgroundColor: colorTokens.brandSurface,
  },
  still: { width: 56, height: 56, marginVertical: 6, borderRadius: radius.md, backgroundColor: colorTokens.divider },
  name: { flex: 1, color: colorTokens.textPrimary, fontFamily: fonts.medium, fontSize: 14 },
  remove: { width: layout.touchTarget, height: layout.touchTarget, alignItems: "center", justifyContent: "center" },
  add: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colorTokens.divider,
    borderRadius: radius.md,
    backgroundColor: colorTokens.backgroundAlt,
  },
  addText: { color: colorTokens.textMuted, fontFamily: fonts.semiBold, fontSize: 14 },
  pressed: { opacity: 0.8 },
  problem: { color: colorTokens.errorText, fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
});
