import { Pressable, StyleSheet, Text, View } from "react-native";
import { Clock, RotateCcw } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useNetworkStore } from "@/lib/network";
import { colorTokens, fonts, radius, webPointer } from "@/theme";

/**
 * A quiet note shown while a first load is taking longer than it should, with
 * a way to try again. It sits above the skeleton, so the page never looks frozen.
 */
export function SlowNetworkNotice({ onRetry }: { onRetry?: () => void }) {
  const { t, language } = useTranslation();
  const isOnline = useNetworkStore((s) => s.isOnline);
  const bengali = language === "bn";
  // Offline the banner already says why nothing loads; "slow" would be wrong.
  if (!isOnline) return null;
  return (
    <View accessibilityLiveRegion="polite" role="status" style={styles.row} testID="slow-network-notice">
      <Clock color={colorTokens.textSecondary} size={16} strokeWidth={2} />
      <Text style={[styles.text, bengali && styles.bengali]}>{t("network.slow")}</Text>
      {onRetry ? (
        <Pressable
          accessibilityLabel={t("network.retry")}
          accessibilityRole="button"
          hitSlop={8}
          onPress={onRetry}
          style={({ pressed }) => [styles.retry, pressed && styles.pressed, webPointer]}
        >
          <RotateCcw color={colorTokens.brandText} size={14} strokeWidth={2.25} />
          <Text style={[styles.retryText, bengali && styles.bengali]}>{t("network.retry")}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surfaceSunken,
  },
  text: {
    flex: 1,
    minWidth: 160,
    color: colorTokens.textSecondary,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  retry: {
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    borderRadius: radius.card,
  },
  pressed: { opacity: 0.6 },
  retryText: {
    color: colorTokens.brandText,
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  bengali: { lineHeight: 22 },
});
