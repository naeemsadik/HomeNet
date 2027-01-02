import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { Video } from "@/components/icons";
import { GuideRiskNote } from "@/features/news/components/GuideRiskNote";
import { GuideVideoEmbed } from "@/features/news/components/GuideVideoEmbed";
import { MarkdownRenderer } from "@/features/news/components/MarkdownRenderer";
import type { PropertyGuide } from "@/features/news/types/news";
import { useTranslation } from "@/i18n";
import { colorTokens, fontTokens, radius } from "@/theme";

/**
 * The post as a reader will see it, drawn with the public guide page's own
 * parts: the same sanitised markdown, video player and risk note. Every other
 * field is plain text. A block that is switched off leaves no trace.
 *
 * `language` is the editor's tab, so switching to Bangla previews Bangla.
 */
export function StudioPreview({
  guide,
  videoPending,
  language,
}: {
  guide: PropertyGuide | null;
  videoPending: boolean;
  language: "en" | "bn";
}) {
  const { t } = useTranslation();
  if (!guide) return null;
  const bn = language === "bn";
  const title = (bn && guide.titleBn) || guide.title;
  const excerpt = (bn && guide.excerptBn) || guide.excerpt;
  const body = bn ? guide.contentMarkdownBn || guide.contentMarkdown : guide.contentMarkdown || guide.contentMarkdownBn;
  const cover = guide.coverImage;
  const alt = (bn && cover?.altBn) || cover?.alt || undefined;

  return (
    <View style={styles.page} testID="studio-preview">
      {guide.video ? (
        <GuideVideoEmbed title={title} video={guide.video} />
      ) : videoPending ? (
        <View style={styles.pendingVideo} testID="studio-preview-video-pending">
          <Video color={colorTokens.textMuted} size={20} strokeWidth={1.5} />
          <Text style={[styles.pendingText, bn && styles.pendingTextBn]}>{t("admin.content.blocks.videoUnsaved")}</Text>
        </View>
      ) : null}
      {cover && !guide.video ? (
        <Image accessibilityLabel={alt} contentFit="cover" source={{ uri: cover.url }} style={styles.cover} testID="studio-preview-cover" />
      ) : null}

      <Text accessibilityRole="header" aria-level={1} style={[styles.title, bn && styles.titleBn]}>
        {title}
      </Text>
      {excerpt ? <Text style={[styles.excerpt, bn && styles.excerptBn]}>{excerpt}</Text> : null}
      {guide.riskNote ? (
        // GuideRiskNote picks its text by the site's language; the preview follows the editor's tab.
        <GuideRiskNote note={{ ...guide.riskNote, text: bn ? guide.riskNote.textBn : guide.riskNote.text, textBn: bn ? guide.riskNote.textBn : guide.riskNote.text }} />
      ) : null}
      {body ? <MarkdownRenderer content={body} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: 14 },
  pendingVideo: {
    aspectRatio: 16 / 9,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.surfaceSunken,
  },
  pendingText: { maxWidth: 260, textAlign: "center", fontFamily: fontTokens.regular, fontSize: 13, lineHeight: 19, color: colorTokens.textSecondary },
  pendingTextBn: { lineHeight: 23 },
  cover: { width: "100%", aspectRatio: 16 / 9, borderRadius: radius.xl, backgroundColor: colorTokens.surfaceSunken },
  title: { fontFamily: fontTokens.headingBold, fontSize: 24, lineHeight: 31, color: colorTokens.textPrimary },
  titleBn: { lineHeight: 36 },
  excerpt: { fontFamily: fontTokens.regular, fontSize: 15, lineHeight: 23, color: colorTokens.textSecondary },
  excerptBn: { lineHeight: 27 },
});
