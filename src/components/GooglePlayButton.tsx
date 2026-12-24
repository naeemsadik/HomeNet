import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { openExternalUrl } from "@/lib/safeUrl";
import { ANDROID_PACKAGE } from "@/lib/seo";
import { fonts, webPointer } from "@/theme";

/** The referrer shows these installs as "website / footer" in Play Console's acquisition report. */
const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}&referrer=${encodeURIComponent("utm_source=website&utm_medium=footer")}`;

export function GooglePlayButton() {
  return (
    <Pressable
      accessibilityLabel="Get it on Google Play"
      accessibilityRole="link"
      style={[styles.playStoreBtn, webPointer]}
      // On the web, a real link, so search engines can follow it to the store page.
      {...(Platform.OS === "web"
        ? ({ href: PLAY_STORE_URL, hrefAttrs: { target: "_blank", rel: "noopener noreferrer" } } as any)
        : { onPress: () => openExternalUrl(PLAY_STORE_URL) })}
    >
      <Svg width="22" height="24" viewBox="0 0 512 512">
        <Path
          fill="#4285F4"
          d="M32.5 48.3v415.4c0 10.9 5.8 20.9 15.1 26.4l230.9-234.1L47.6 21.9c-9.3 5.5-15.1 15.5-15.1 26.4z"
        />
        <Path
          fill="#FBBC04"
          d="M380.2 329.8l-101.7-73.8 101.7-73.8 54.3 31.3c15.4 8.9 25 25.3 25 42.5s-9.6 33.6-25 42.5l-54.3 31.3z"
        />
        <Path
          fill="#EA4335"
          d="M278.5 256L47.6 489.1c11.9 6.8 26.6 6.8 38.5 0l294.1-159.3-101.7-73.8z"
        />
        <Path
          fill="#34A853"
          d="M380.2 182.2L86.1 22.9C74.2 16 59.5 16 47.6 22.9L278.5 256l101.7-73.8z"
        />
      </Svg>
      <View style={styles.playStoreTextWrap}>
        <Text style={styles.playStoreSub}>GET IT ON</Text>
        <Text style={styles.playStoreTitle}>Google Play</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  playStoreBtn: {
    backgroundColor: "#000000",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7.5,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    alignSelf: "flex-start",
    flexShrink: 0,
  },
  playStoreTextWrap: {
    justifyContent: "center",
  },
  playStoreSub: {
    color: "#FFFFFF",
    fontSize: 8.5,
    fontFamily: fonts.medium,
    letterSpacing: 0.5,
    lineHeight: 11,
  },
  playStoreTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: fonts.bold,
    fontWeight: "700",
    lineHeight: 17,
  },
});
