import { useEffect, useRef, type RefObject } from "react";
import { Platform, type ScrollView, StyleSheet, Text, View } from "react-native";
import { AlertCircle } from "@/components/icons";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { colorTokens, fonts } from "@/theme";
import { MIN_PHOTOS } from "../utils/photoRule";

/** "Photos" with its rule beside it: required, and how many (photoRule.ts). Video says optional. */
export function MediaLabel({ kind, style }: { kind: "photos" | "video"; style?: object }) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  return (
    <Text style={[styles.label, bn && styles.labelBn, style]}>
      {/* The older video label says "(optional)" itself; here the rule after it does. */}
      {t(kind === "photos" ? "wizard.media.imagesLabel" : "photoRule.videoLabel")}
      <Text style={styles.rule}>
        {"  ·  "}
        {kind === "photos" ? t("photoRule.required", { min: formatLocalizedNumber(MIN_PHOTOS, language) }) : t("photoRule.optional")}
      </Text>
    </Text>
  );
}

/** Space left above the note in the app, so the add button over it stays in view. */
const REVEAL_ABOVE = 160;

/** In the app: scrolls the form to the note. The tips above it vary in height, so its place is measured. */
export function revealInScroll(scroll: ScrollView | null, note: View | null) {
  // getInnerViewRef is missing from React Native's own types.
  const content = (scroll as unknown as { getInnerViewRef?: () => View | null } | null)?.getInnerViewRef?.();
  if (!scroll || !content || !note) return;
  note.measureLayout(content, (_x, y) => scroll.scrollTo({ y: Math.max(0, y - REVEAL_ABOVE), animated: true }));
}

/**
 * Said right under the photos when Next, Submit or Save is pressed with too few:
 * a short red line with the reason, not a silent disabled button.
 */
/** `count` is how many photos there are now. `attempt` counts the presses: each one scrolls back to the note, even if it is already showing. */
export function PhotoRequiredNote({ show, count, attempt = 0, noteRef }: { show: boolean; count: number; attempt?: number; noteRef?: RefObject<View | null> }) {
  const { t, language } = useTranslation();
  const ownRef = useRef<View>(null);
  const ref = noteRef ?? ownRef;
  // Bring the note itself into view: the button pressed is usually further
  // down, below the tips, the video and the virtual tour field.
  useEffect(() => {
    if (!show || Platform.OS !== "web") return;
    // After layout, so the note has its final place in the page.
    const frame = requestAnimationFrame(() =>
      (ref.current as unknown as HTMLElement | null)?.scrollIntoView?.({ block: "center", behavior: "smooth" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [show, attempt, ref]);
  if (!show) return null;
  const bn = language === "bn";
  return (
    <View ref={ref} accessibilityLiveRegion="polite" role="alert" style={styles.note} testID="photo-required">
      <View style={[styles.icon, bn && styles.iconBn]}>
        <AlertCircle color={colorTokens.errorText} size={16} strokeWidth={1.75} />
      </View>
      <Text style={[styles.text, bn && styles.textBn]}>{t(count ? "photoRule.missingSome" : "photoRule.missing", {
        min: formatLocalizedNumber(MIN_PHOTOS, language),
        count: formatLocalizedNumber(count, language),
      })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colorTokens.textPrimary, fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, marginBottom: 8 },
  labelBn: { lineHeight: 23 },
  rule: { color: colorTokens.muted, fontFamily: fonts.regular },
  note: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 8, marginBottom: 12 },
  icon: { marginTop: 2 },
  iconBn: { marginTop: 4 },
  text: { flex: 1, color: colorTokens.errorText, fontFamily: fonts.medium, fontSize: 13, lineHeight: 20 },
  textBn: { lineHeight: 24 },
});
