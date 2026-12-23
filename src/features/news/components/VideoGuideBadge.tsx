import { StyleSheet, Text, View } from "react-native";
import { Video } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, radius } from "@/theme";

/** Marks a guide card whose guide opens with a video. */
export function VideoGuideBadge() {
  const { t, language } = useTranslation();
  return (
    <View style={styles.badge}>
      <Video color={colorTokens.body} size={12} strokeWidth={2.2} />
      <Text style={[styles.text, language === "bn" && styles.textBn]}>{t("guides.video.badge")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
  },
  text: { color: colorTokens.body, fontFamily: fonts.semiBold, fontSize: 11, lineHeight: 15 },
  textBn: { lineHeight: 18 },
});
