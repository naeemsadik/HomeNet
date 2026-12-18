import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ExternalLink } from "@/components/icons";
import { AppLink } from "@/components/ui";
import { useResponsive } from "@/hooks/useResponsive";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { videoPoster, videoSources } from "@/lib/cloudinaryImage";
import { colorTokens, fonts, layout, radius } from "@/theme";
import { listingVideos, type MediaLike } from "../utils/listingMedia";
import { PropertyVideoPlayer } from "./PropertyVideoPlayer";

type PropertyVideosProps = {
  media: readonly MediaLike[] | null | undefined;
  /** The listing's title, for the players' names. */
  title: string;
  /** False while another page covers this one: the router keeps it mounted, and a video would play on. */
  active?: boolean;
};

/** A listing's videos, one player each. Renders nothing when it has none. */
export function PropertyVideos({ media, title, active = true }: PropertyVideosProps) {
  const { t, language } = useTranslation();
  const videos = listingVideos(media);
  if (!videos.length) return null;
  return (
    <View style={styles.list}>
      {videos.map((video, index) => (
        <VideoFrame
          key={video.url}
          active={active}
          label={t("listingMedia.videoLabel", {
            index: formatLocalizedNumber(index + 1, language),
            total: formatLocalizedNumber(videos.length, language),
            title,
          })}
          url={video.url}
        />
      ))}
    </View>
  );
}

function VideoFrame({ url, label, active }: { url: string; label: string; active: boolean }) {
  const { t, language } = useTranslation();
  const { isPhone } = useResponsive();
  const [failed, setFailed] = useState(false);
  const bn = language === "bn";

  return (
    // Sized before the video loads, so nothing moves. Phone videos are often upright: a square
    // frame on a phone keeps them large enough to watch.
    <View style={[styles.frame, { aspectRatio: isPhone ? 1 : 16 / 9 }]}>
      {failed ? (
        <View aria-live="polite" style={styles.failed}>
          <Text style={[styles.failedText, bn && styles.textBn]}>{t("listingMedia.videoFailed")}</Text>
          <AppLink href={url} style={styles.open}>
            <Text style={[styles.openText, bn && styles.textBn]}>{t("listingMedia.openVideo")}</Text>
            <ExternalLink color={colorTokens.onInk} size={15} strokeWidth={2.2} />
          </AppLink>
        </View>
      ) : (
        <PropertyVideoPlayer
          active={active}
          label={label}
          onFailed={() => setFailed(true)}
          poster={videoPoster(url, 1280)}
          sources={videoSources(url)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  frame: { width: "100%", overflow: "hidden", borderRadius: radius.card, backgroundColor: colorTokens.ink },
  failed: { flex: 1, alignItems: "center", justifyContent: "center", gap: 4, padding: 24 },
  failedText: { color: colorTokens.onInk, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, textAlign: "center" },
  open: { minHeight: layout.touchTarget, flexDirection: "row", alignItems: "center", gap: 6 },
  openText: { color: colorTokens.onInk, fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20, textDecorationLine: "underline" },
  textBn: { lineHeight: 26 },
});
