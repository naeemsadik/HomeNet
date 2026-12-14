import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { WebView, type WebViewProps } from "react-native-webview";
import { useTranslation } from "@/i18n";
import { openExternalUrl } from "@/lib/safeUrl";
import { SITE_URL } from "@/lib/seo";
import { colorTokens, fonts } from "@/theme";
import type { GuideVideoPlayerProps } from "./GuideVideoPlayer";

type LoadRequest = Parameters<NonNullable<WebViewProps["onShouldStartLoadWithRequest"]>>[0];

const FRAME_HOSTS = ["facebook.com", "fbcdn.net", "youtube.com", "youtube-nocookie.com"];

function isPlatformUrl(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && FRAME_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

/**
 * The web view shows one player. Inside the player's frame only the platform's
 * own pages load; a tapped link (the creator's page, "watch on Facebook") opens
 * in the phone's browser or the Facebook app instead of replacing the video.
 */
export function allowVideoNavigation(src: string, request: Pick<LoadRequest, "url"> & { isTopFrame?: boolean }): boolean {
  const { url } = request;
  if (url === `${SITE_URL}/` || url === src || url === "about:blank") return true;
  if (request.isTopFrame === false) return isPlatformUrl(url);
  if (url.startsWith("https://")) openExternalUrl(url);
  return false;
}

const attr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The player inside an iframe, as on the website: it is built for a frame, not to be a page of its own. */
export function videoPage(src: string, title: string): string {
  return (
    `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<style>html,body{margin:0;height:100%;background:transparent}iframe{border:0;width:100%;height:100%;display:block}</style></head>` +
    `<body><iframe title="${attr(title)}" src="${attr(src)}" scrolling="no" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe></body></html>`
  );
}

/** The platform's own player, in the app. */
export function GuideVideoPlayer({ src, title, onSettled }: GuideVideoPlayerProps) {
  const { t, language } = useTranslation();
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <View style={styles.failed}>
        <Text style={[styles.failedText, language === "bn" && styles.failedTextBn]}>{t("guides.video.failed")}</Text>
      </View>
    );
  }
  return (
    <WebView
      accessibilityLabel={title}
      source={{ html: videoPage(src, title), baseUrl: `${SITE_URL}/` }}
      originWhitelist={["https://*", "about:*"]}
      onShouldStartLoadWithRequest={(request) => allowVideoNavigation(src, request)}
      onLoadEnd={onSettled}
      onError={() => setFailed(true)}
      javaScriptEnabled
      domStorageEnabled
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      allowFileAccess={false}
      mixedContentMode="never"
      setSupportMultipleWindows={false}
      overScrollMode="never"
      scrollEnabled={false}
      style={styles.web}
    />
  );
}

const styles = StyleSheet.create({
  // See-through until the player paints, so the spinner behind it shows.
  web: { flex: 1, backgroundColor: "transparent" },
  failed: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colorTokens.ink },
  failedText: { color: colorTokens.onInk, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, textAlign: "center" },
  failedTextBn: { lineHeight: 26 },
});
