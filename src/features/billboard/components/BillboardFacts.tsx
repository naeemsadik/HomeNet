import { StyleSheet, Text, View } from "react-native";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, radius } from "@/theme";
import { useResponsive } from "@/hooks/useResponsive";
import { billboardFactRows } from "../billboardText";

/** A billboard's own facts on its detail page. Nothing at all when the owner stated none. */
export function BillboardFacts({
  listing,
}: {
  listing: { area_size?: number | null; amenities?: Record<string, unknown> | null };
}) {
  const { t, language } = useTranslation();
  const { isPhone } = useResponsive();
  // The area is among the key facts under the title.
  const rows = billboardFactRows(listing, t, language).filter((row) => row.key !== "area");
  if (!rows.length) return null;
  return (
    <View style={[styles.card, isPhone && styles.cardPhone]}>
      <Text accessibilityRole="header" aria-level={2} style={styles.heading}>
        {t("billboard.facts.heading")}
      </Text>
      <View style={styles.grid}>
        {rows.map((row) => (
          <View key={row.key} style={[styles.row, isPhone && styles.rowPhone]}>
            <Text style={styles.label}>{row.label}</Text>
            <Text style={[styles.value, isPhone && styles.valuePhone]}>{row.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16,
    padding: 24,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
  },
  cardPhone: { padding: 16 },
  heading: { fontFamily: fonts.bold, fontSize: 18, color: colorTokens.ink },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: 32 },
  row: {
    flexGrow: 1,
    flexBasis: "45%",
    gap: 4,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
  },
  // One fact to a line, label left and answer right, so a long Bangla label is never cut.
  rowPhone: { flexBasis: "100%", flexDirection: "row", justifyContent: "space-between", gap: 16 },
  label: { flexShrink: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colorTokens.muted },
  valuePhone: { textAlign: "right" },
  value: { flexShrink: 1, fontFamily: fonts.semiBold, fontSize: 15, lineHeight: 21, color: colorTokens.ink },
});
