import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "@/i18n";
import { pressedState } from "@/lib/a11yState";
import type { WebPressState } from "@/lib/pressState";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";
import { GUIDE_TABS, type GuideTab } from "../utils/guideTabs";

/** The subject tabs over a list of guides. On a phone's homepage they are one row to swipe. */
export function GuideTabBar({
  active,
  onChange,
  swipe = false,
}: {
  active: GuideTab;
  onChange: (tab: GuideTab) => void;
  swipe?: boolean;
}) {
  const { t } = useTranslation();
  const chips = GUIDE_TABS.map(({ key, label }) => {
    const selected = key === active;
    return (
      <Pressable
        key={key}
        onPress={() => onChange(key)}
        style={({ hovered }: WebPressState) => [
          styles.chip,
          selected && styles.chipActive,
          hovered && !selected && styles.chipHovered,
          webPointer,
        ]}
        accessibilityRole="button"
        accessibilityLabel={t("guides.filterByTab", { tab: t(label) })}
        {...pressedState(selected)}
      >
        <Text style={[styles.text, selected && styles.textActive]}>{t(label)}</Text>
      </Pressable>
    );
  });
  if (!swipe) return <View style={[styles.row, styles.wrap]}>{chips}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8 },
  wrap: { flexWrap: "wrap" },
  chip: {
    minHeight: layout.touchTarget,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colorTokens.surface,
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  chipActive: { backgroundColor: colorTokens.ink, borderColor: colorTokens.ink },
  chipHovered: { backgroundColor: colorTokens.surfaceSunken },
  text: { color: colorTokens.muted, fontFamily: fonts.semiBold, fontSize: 13.5 },
  textActive: { color: colorTokens.surface, fontFamily: fonts.bold },
});
