import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { SITE_URL } from "@/lib/seo";
import { colorTokens } from "@/theme";
import type { PropertyVideoPlayerProps } from "./PropertyVideoPlayer";

const FAILED = "video-error";

const attr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A page holding only the video. A `<source>` error does not bubble, so the last one is listened to directly. */
export function videoDocument(sources: string[], poster: string | undefined, label: string): string {
  return (
    `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<style>html,body{margin:0;height:100%;background:${colorTokens.ink}}video{width:100%;height:100%;display:block;object-fit:contain}</style></head>` +
    `<body><video controls playsinline preload="none" aria-label="${attr(label)}"${poster ? ` poster="${attr(poster)}"` : ""}>` +
    sources.map((src) => `<source src="${attr(src)}">`).join("") +
    `</video><script>document.querySelector("source:last-of-type").addEventListener("error",function(){window.ReactNativeWebView.postMessage("${FAILED}")})</script></body></html>`
  );
}

/**
 * The video in the app, in the phone's web view: no video library is installed, and adding one
 * needs a new app build. Leaving the screen removes the web view, which stops the sound.
 */
export function PropertyVideoPlayer({ sources, poster, label, active, onFailed }: PropertyVideoPlayerProps) {
  if (!active) return <View style={styles.player} />;
  return (
    <WebView
      accessibilityLabel={label}
      allowFileAccess={false}
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      javaScriptEnabled
      mixedContentMode="never"
      onError={onFailed}
      onMessage={(event) => {
        if (event.nativeEvent.data === FAILED) onFailed();
      }}
      originWhitelist={["https://*", "about:*"]}
      overScrollMode="never"
      scrollEnabled={false}
      setSupportMultipleWindows={false}
      source={{ html: videoDocument(sources, poster, label), baseUrl: `${SITE_URL}/` }}
      style={styles.player}
    />
  );
}

const styles = StyleSheet.create({
  player: { flex: 1, backgroundColor: colorTokens.ink },
});
