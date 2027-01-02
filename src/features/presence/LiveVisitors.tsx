import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useTranslation } from "@/i18n";
import { formatLocalizedNumber } from "@/i18n/dataTranslators";
import { colorTokens, fonts, radius } from "@/theme";
import { useLiveVisitors } from "./useLiveVisitors";

/** "12 people are on HomeNet now". Shows nothing until there is a real count, large enough to show. */
export function LiveVisitors({ style }: { style?: StyleProp<ViewStyle> }) {
  const { t, language } = useTranslation();
  const active = useLiveVisitors();
  if (active === null) return null;
  const count = formatLocalizedNumber(active, language);
  return (
    <View testID="live-visitors" style={[styles.pill, style]}>
      <View style={styles.dot} />
      <Text style={styles.label}>{active === 1 ? t("liveVisitors.one", { count }) : t("liveVisitors.other", { count })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colorTokens.brandSurface,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colorTokens.brand },
  label: { color: colorTokens.ink, fontFamily: fonts.semiBold, fontSize: 13, lineHeight: 19 },
});
