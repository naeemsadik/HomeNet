import { StyleSheet, Text, View } from "react-native";
import { AlertCircle } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { MESS_DEMO } from "@/lib/features";
import { colorTokens, fonts, layout, radius } from "@/theme";

/**
 * Shown on every Mess & Seat Share page while it runs on sample listings: they are not
 * real, nothing posted is kept, and no number in them belongs to anyone. Renders nothing
 * once the page is on the real API.
 */
export function DemoNotice({
  embedded = false,
  columnWidth,
}: {
  embedded?: boolean;
  /** The page's own column, for a page narrower than the default: the banner lines up with it. */
  columnWidth?: number;
} = {}) {
  const { t } = useTranslation();
  if (!MESS_DEMO) return null;
  return (
    // Embedded: inside a page that already has its own width and gutter (My listings).
    <View accessibilityRole="alert" style={embedded ? null : [styles.wrap, columnWidth ? { maxWidth: columnWidth, paddingHorizontal: 0 } : null]}>
      <View style={styles.box}>
        <AlertCircle color={colorTokens.warningText} size={18} strokeWidth={2} />
        <View style={styles.text}>
          <Text style={styles.title}>{t("mess.demo.title")}</Text>
          <Text style={styles.body}>{t("mess.demo.notice")}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", maxWidth: 1040, alignSelf: "center", paddingHorizontal: layout.gutter, paddingTop: 16 },
  box: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colorTokens.warningSurface,
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20, color: colorTokens.warningText },
  body: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colorTokens.body },
});
