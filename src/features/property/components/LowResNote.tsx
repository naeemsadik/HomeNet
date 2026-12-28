import { StyleSheet, Text, View } from "react-native";
import { ImageOff } from "@/components/icons";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { colorTokens, fonts } from "@/theme";

/**
 * A quiet strip across the foot of a thumbnail whose photo is under 800px
 * (photoResolution.ts). It informs and never blocks: the photo still
 * uploads. The full advice sits in LowResHint under the photos.
 */
export function LowResNote({ index }: { index: number }) {
  const { t, language } = useTranslation();
  return (
    <View
      accessible
      accessibilityLabel={t("mediaTips.lowResAria", { index: formatLocalizedNumber(index, language) })}
      style={styles.strip}
      testID="low-res-note"
    >
      <ImageOff color={colorTokens.onInk} size={12} strokeWidth={2} />
      <Text numberOfLines={1} style={[styles.text, language === "bn" && styles.textBn]}>
        {t("mediaTips.lowResShort")}
      </Text>
    </View>
  );
}

/** One line under the photos, shown only while a low-resolution photo is in the list. */
export function LowResHint({ show }: { show: boolean }) {
  const { t, language } = useTranslation();
  if (!show) return null;
  return <Text style={[styles.hint, language === "bn" && styles.hintBn]}>{t("mediaTips.lowRes")}</Text>;
}

const styles = StyleSheet.create({
  strip: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    backgroundColor: colorTokens.overlay,
  },
  text: { flexShrink: 1, color: colorTokens.onInk, fontFamily: fonts.medium, fontSize: 11, lineHeight: 15 },
  textBn: { lineHeight: 18 },
  hint: { marginTop: 6, color: colorTokens.body, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  hintBn: { lineHeight: 23 },
});
