import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import { usePathname } from "expo-router";
import { ExternalLink, Play, Video } from "@/components/icons";
import { AppLink } from "@/components/ui";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import { formatLocalizedNumber } from "@/i18n/dataTranslators";
import { isSafeLinkUrl } from "@/lib/safeUrl";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";
import type { GuideVideoEmbed as GuideVideo } from "../types/news";
import { playerUrl } from "../utils/guideVideo";
import { GuideVideoPlayer } from "./GuideVideoPlayer";

/** The widest the player gets: a vertical reel stays phone-sized on a desktop. */
const MAX_WIDTH = { "9:16": 360, "16:9": 720 } as const;

/**
 * Another creator's video inside a guide. Nothing is requested from the
 * platform until the reader presses play, and the credit with a link to the
 * original is always there: it is also the way to the video when an ad blocker
 * or a strict browser refuses the player.
 */
export function GuideVideoEmbed(props: { video: GuideVideo; title: string }) {
  // The router keeps this screen mounted behind the next one, so without a
  // new key the video would go on playing, unseen, on the page after it.
  const pathname = usePathname();
  return <VideoCard key={`${pathname} ${props.video.embedUrl}`} {...props} />;
}

function VideoCard({ video, title }: { video: GuideVideo; title: string }) {
  const { t, language } = useTranslation();
  const { isPhone } = useResponsive();
  const maxWidth = MAX_WIDTH[video.aspectRatio];
  const frame = useRef<View>(null);
  const layoutWidth = useRef(0);
  // Set once, on play: a later resize must not reload a playing video.
  const [src, setSrc] = useState<string | null>(null);
  const [settled, setSettled] = useState(false);
  const [hovered, setHovered] = useState(false);

  if (!playerUrl(video, maxWidth)) return null;

  // Measured on the press, not kept from an earlier layout: Facebook crops the
  // video when its player is asked for at any other width than its box.
  const play = () => {
    const box = frame.current as unknown as { getBoundingClientRect?: () => { width: number } } | null;
    const width = box?.getBoundingClientRect?.().width || layoutWidth.current || maxWidth;
    setSrc(playerUrl(video, width));
  };

  const bn = language === "bn";
  const facebook = video.platform === "facebook";
  const creator = bn && video.creatorNameBn ? video.creatorNameBn : video.creatorName;
  const disclaimer = bn && video.disclaimerBn ? video.disclaimerBn : video.disclaimer;
  const platform = t(facebook ? "guides.video.facebook" : "guides.video.youtube");
  const playLabel = t(facebook ? "guides.video.playFacebook" : "guides.video.playYoutube");
  const watchLabel = t(facebook ? "guides.video.watchOnFacebook" : "guides.video.watchOnYoutube");

  const creatorUrl = creator && video.creatorUrl && isSafeLinkUrl(video.creatorUrl) ? video.creatorUrl : null;
  const source = (
    <>
      <Video color={colorTokens.muted} size={16} strokeWidth={2} />
      <Text style={[styles.sourceText, bn && styles.sourceTextBn, creatorUrl ? styles.sourceLink : null]}>
        {creator ? t("guides.video.source", { creator, platform }) : t("guides.video.sourcePlatform", { platform })}
      </Text>
    </>
  );

  return (
    <View style={[styles.showcase, isPhone && styles.showcasePhone]} testID="guide-video">
      <View
        onLayout={(event: LayoutChangeEvent) => {
          layoutWidth.current = event.nativeEvent?.layout?.width ?? 0;
        }}
        ref={frame}
        style={[styles.frame, { maxWidth, aspectRatio: video.aspectRatio === "9:16" ? 9 / 16 : 16 / 9 }]}
      >
        {src ? (
          <>
            {/* The platform can take seconds on a slow connection. */}
            {settled ? null : (
              <View pointerEvents="none" style={styles.loading}>
                <ActivityIndicator accessibilityLabel={t("guides.video.loading")} color={colorTokens.brand} size="large" />
              </View>
            )}
            <GuideVideoPlayer onSettled={() => setSettled(true)} src={src} title={creator ? t("guides.video.playerTitle", { title, creator }) : t("guides.video.playerTitlePlatform", { title, platform })} />
          </>
        ) : (
          <Pressable
            accessibilityLabel={`${playLabel}: ${title}`}
            accessibilityRole="button"
            onHoverIn={() => setHovered(true)}
            onHoverOut={() => setHovered(false)}
            onPress={play}
            style={({ pressed }) => [styles.facade, pressed && styles.pressed, webPointer]}
            testID="guide-video-play"
          >
            {video.durationLabel ? (
              <View style={styles.duration}>
                <Text style={styles.durationText}>{formatLocalizedNumber(video.durationLabel, language)}</Text>
              </View>
            ) : null}
            <View style={[styles.playButton, hovered && styles.playButtonHovered]}>
              <Play color={colorTokens.onBrand} fill={colorTokens.onBrand} size={26} strokeWidth={1.75} style={styles.playIcon} />
            </View>
            <Text style={[styles.playLabel, bn && styles.playLabelBn]}>{playLabel}</Text>
            <Text style={[styles.notice, bn && styles.noticeBn]}>{t("guides.video.loadsFrom", { platform })}</Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.credit, { maxWidth }]}>
        {creatorUrl ? (
          <AppLink accessibilityLabel={t("guides.video.creatorAria", { creator: creator ?? "" })} href={creatorUrl} style={styles.source}>
            {source}
          </AppLink>
        ) : (
          <View style={styles.source}>{source}</View>
        )}
        <AppLink
          accessibilityLabel={creator ? t("guides.video.watchAria", { creator, platform }) : t("guides.video.watchAriaPlatform", { platform })}
          href={video.originalUrl}
          style={styles.watch}
        >
          <Text style={[styles.watchText, bn && styles.sourceTextBn]}>{watchLabel}</Text>
          <ExternalLink color={colorTokens.brandText} size={15} strokeWidth={2.2} />
        </AppLink>
        {src ? <Text style={[styles.help, bn && styles.sourceTextBn]}>{t("guides.video.notLoading", { platform })}</Text> : null}
        {/* The editor's own words about the video: plain text, never markup. */}
        {disclaimer ? <Text style={[styles.help, bn && styles.sourceTextBn]} testID="guide-video-disclaimer">{disclaimer}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  showcase: {
    alignItems: "center",
    gap: 12,
    padding: 24,
    // A card: radius.card like the cards around it (radius.lg is for buttons).
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surfaceSunken,
  },
  showcasePhone: { padding: 12 },
  frame: {
    width: "100%",
    overflow: "hidden",
    borderRadius: radius.card,
    backgroundColor: colorTokens.ink,
  },
  facade: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 24,
  },
  pressed: { opacity: 0.85 },
  loading: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  duration: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.24)",
  },
  durationText: { color: colorTokens.onInk, fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 16 },
  playButton: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colorTokens.brand,
  },
  playButtonHovered: { backgroundColor: colorTokens.brandHover },
  // A triangle's visual centre sits left of its box.
  playIcon: { marginLeft: 3 },
  playLabel: { color: colorTokens.onInk, fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 22, textAlign: "center" },
  playLabelBn: { lineHeight: 28 },
  notice: {
    maxWidth: 260,
    color: colorTokens.onInk,
    opacity: 0.72,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  noticeBn: { lineHeight: 22 },
  credit: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 12,
  },
  source: { minHeight: layout.touchTarget, flexDirection: "row", alignItems: "center", gap: 8 },
  sourceText: { color: colorTokens.body, fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  sourceTextBn: { lineHeight: 24 },
  sourceLink: { textDecorationLine: "underline", textDecorationColor: colorTokens.subtle },
  watch: { minHeight: layout.touchTarget, flexDirection: "row", alignItems: "center", gap: 6 },
  watchText: { color: colorTokens.brandText, fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20, textDecorationLine: "underline" },
  help: { width: "100%", color: colorTokens.muted, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
});
