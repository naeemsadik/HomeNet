import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { startBillboardListing } from "@/lib/startListing";
import { colorTokens, fonts, radius } from "@/theme";

/** Below the billboards: the way in for someone who owns one. */
export function ListBillboardStrip() {
  const { t } = useTranslation();
  return (
    <View style={styles.strip}>
      <Text style={styles.text}>{t("billboard.emptyBody")}</Text>
      <AppButton label={t("billboard.listYours")} onPress={startBillboardListing} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: 20,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
  },
  text: { flex: 1, minWidth: 220, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colorTokens.body },
});
