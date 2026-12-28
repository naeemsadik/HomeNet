import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Camera, Check, ChevronDown, Footprints, Smartphone, Sun, Video, type LucideIcon } from "@/components/icons";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import type { TranslationKey } from "@/i18n";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";

type Tip = { key: TranslationKey; icon: LucideIcon };

const PHOTO_TIPS: Tip[] = [
  { key: "mediaTips.photoLight", icon: Sun },
  { key: "mediaTips.photoSteady", icon: Camera },
  { key: "mediaTips.photoLandscape", icon: Smartphone },
  { key: "mediaTips.photoOriginal", icon: Check },
];
const VIDEO_TIPS: Tip[] = [
  { key: "mediaTips.videoSlow", icon: Footprints },
  { key: "mediaTips.videoShort", icon: Video },
];
/** Tips a phone shows before "See all": enough to fix most photos, short enough to keep the upload button close. */
const PHONE_PREVIEW = 2;

/**
 * Short advice above the photo and video pickers, in Create and Edit.
 * A hairline panel with plain icons, like PhaseCard: it should read as help,
 * not as a warning. On a phone only the first two photo tips show, so the
 * upload button stays near; the rest open with one tap.
 */
export function MediaQualityTips({ showVideo = true }: { showVideo?: boolean }) {
  const { t, language } = useTranslation();
  const { isPhone } = useResponsive();
  const [expanded, setExpanded] = useState(false);
  const bn = language === "bn";
  const collapsed = isPhone && !expanded;

  const renderTip = ({ key, icon: Icon }: Tip) => (
    <View key={key} style={styles.tip} testID="media-tip">
      <View style={[styles.tipIcon, bn && styles.tipIconBn]}>
        <Icon color={colorTokens.muted} size={16} strokeWidth={1.75} />
      </View>
      <Text style={[styles.tipText, bn && styles.tipTextBn]}>{t(key)}</Text>
    </View>
  );

  const photoTips = collapsed ? PHOTO_TIPS.slice(0, PHONE_PREVIEW) : PHOTO_TIPS;

  return (
    <View style={[styles.panel, isPhone && styles.panelPhone]} testID="media-quality-tips">
      <Text accessibilityRole="header" aria-level={3} style={[styles.title, bn && styles.titleBn]}>
        {t("mediaTips.title")}
      </Text>
      <Text style={[styles.summary, bn && styles.summaryBn]}>{t("mediaTips.summary")}</Text>

      <View style={[styles.columns, isPhone && styles.columnsPhone]}>
        <View style={isPhone ? null : styles.column} testID="media-tips-photos">
          <Text style={[styles.heading, bn && styles.headingBn]}>{t("mediaTips.photosHeading")}</Text>
          {photoTips.map(renderTip)}
        </View>
        {showVideo && !collapsed ? (
          <View style={isPhone ? null : styles.column} testID="media-tips-videos">
            <Text style={[styles.heading, bn && styles.headingBn]}>{t("mediaTips.videosHeading")}</Text>
            {VIDEO_TIPS.map(renderTip)}
          </View>
        ) : null}
      </View>

      {isPhone ? (
        <Pressable
          accessibilityRole="button"
          aria-expanded={expanded}
          onPress={() => setExpanded((open) => !open)}
          style={({ pressed }) => [styles.toggle, webPointer, pressed && styles.pressed]}
        >
          <Text style={[styles.toggleText, bn && styles.toggleTextBn]}>
            {t(expanded ? "mediaTips.showLess" : "mediaTips.showAll")}
          </Text>
          <View style={expanded && styles.chevronOpen}>
            <ChevronDown color={colorTokens.brandText} size={16} strokeWidth={2} />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginBottom: 20,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.canvas,
  },
  panelPhone: { paddingVertical: 14, paddingHorizontal: 16, marginBottom: 16 },
  title: { color: colorTokens.ink, fontFamily: fonts.headingSemiBold, fontSize: 16, lineHeight: 22 },
  titleBn: { lineHeight: 28 },
  summary: { marginTop: 2, color: colorTokens.body, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  summaryBn: { lineHeight: 24 },
  columns: { flexDirection: "row", columnGap: 32, marginTop: 12 },
  columnsPhone: { flexDirection: "column", marginTop: 8 },
  // Side by side only. Stacked on a phone, flex would split the height evenly and overlap them.
  column: { flex: 1, minWidth: 0 },
  heading: { marginTop: 4, marginBottom: 2, color: colorTokens.muted, fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 18 },
  headingBn: { lineHeight: 22 },
  tip: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingVertical: 5 },
  // Centres a 16px icon on the first line of text.
  tipIcon: { marginTop: 2.5 },
  tipIconBn: { marginTop: 4.5 },
  tipText: { flex: 1, color: colorTokens.textPrimary, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  tipTextBn: { lineHeight: 25 },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: layout.touchTarget,
    marginTop: 2,
    marginBottom: -10,
  },
  pressed: { opacity: 0.6 },
  // The full row: Android measures this Bangla label too narrow and drops its last word.
  toggleText: { flex: 1, color: colorTokens.brandText, fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20 },
  toggleTextBn: { lineHeight: 24 },
  chevronOpen: { transform: [{ rotate: "180deg" }] },
});
