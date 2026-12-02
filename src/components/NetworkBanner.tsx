import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Wifi, WifiOff } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { USE_NATIVE_DRIVER } from "@/lib/animation";
import { useNetworkStore } from "@/lib/network";
import { colorTokens, fonts, layout, radius } from "@/theme";
import { useResponsive } from "@/hooks/useResponsive";

/** How long "Back online" stays before it fades. */
export const RECONNECTED_VISIBLE_MS = 2500;

type Mode = "hidden" | "offline" | "reconnected";

/**
 * A small status pill just below the app bar: it stays while the device is
 * offline and says "Back online" for a moment when the connection returns.
 * It never blocks a tap; the screen under it keeps working with what it has.
 */
export function NetworkBanner() {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isPhone, isTablet } = useResponsive();
  // Just under the app bar, so it never covers the navigation.
  const navHeight = isPhone ? layout.navHeightPhone : isTablet ? layout.navHeightTablet : layout.navHeight;
  const isOnline = useNetworkStore((s) => s.isOnline);
  const reconnectedAt = useNetworkStore((s) => s.reconnectedAt);
  const [mode, setMode] = useState<Mode>("hidden");
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isOnline) {
      setMode("offline");
      return;
    }
    if (!reconnectedAt) return;
    setMode("reconnected");
    const timer = setTimeout(() => setMode("hidden"), RECONNECTED_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [isOnline, reconnectedAt]);

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: mode === "hidden" ? 0 : 1,
      duration: mode === "hidden" ? 160 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [mode, opacity]);

  if (mode === "hidden") return null;

  const offline = mode === "offline";
  const Icon = offline ? WifiOff : Wifi;
  const bengali = language === "bn";

  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + navHeight + 8 }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        role="status"
        style={[styles.pill, offline ? styles.offline : styles.online, { opacity }]}
        testID="network-banner"
      >
        <Icon color={offline ? colorTokens.onInk : colorTokens.brandText} size={16} strokeWidth={2} />
        <Text
          style={[
            styles.text,
            { color: offline ? colorTokens.onInk : colorTokens.brandText },
            bengali && styles.bengali,
          ]}
        >
          {offline ? t("network.offline") : t("network.backOnline")}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: Platform.OS === "web" ? ("fixed" as "absolute") : "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    zIndex: 10001,
  },
  pill: {
    maxWidth: 520,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  offline: {
    backgroundColor: colorTokens.ink,
    borderColor: colorTokens.ink,
  },
  online: {
    backgroundColor: colorTokens.brandSurface,
    borderColor: colorTokens.brandBorder,
  },
  text: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  bengali: {
    lineHeight: 22,
  },
});
