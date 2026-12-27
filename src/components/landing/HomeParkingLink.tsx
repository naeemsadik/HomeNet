import { StyleSheet, Text, View } from "react-native";
import { ArrowRight, Car } from "@/components/icons";
import { AppLink } from "@/components/ui";
import { PARKING_HREF } from "@/constants/navigation";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, layout, radius } from "@/theme";

/** One row under the homepage cards that opens the parking and garage listings. */
export function HomeParkingLink() {
  const { t } = useTranslation();
  return (
    <AppLink
      accessibilityLabel={t("parking.homeTitle")}
      href={PARKING_HREF}
      hoverStyle={styles.hovered}
      style={styles.row}
    >
      <Car color={colorTokens.brandText} size={24} />
      <View style={styles.copy}>
        <Text style={styles.title}>{t("parking.homeTitle")}</Text>
        <Text style={styles.body}>{t("parking.homeBody")}</Text>
      </View>
      <ArrowRight color={colorTokens.brandText} size={18} strokeWidth={2.4} />
    </AppLink>
  );
}

const styles = StyleSheet.create({
  row: {
    width: "100%",
    minHeight: layout.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
  },
  hovered: { backgroundColor: colorTokens.surfaceSunken },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, color: colorTokens.ink },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colorTokens.body },
});
