import { StyleSheet, Text, View } from "react-native";
import { BookOpen, ExternalLink, ShieldCheck } from "@/components/icons";
import { AppLink } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, layout, radius } from "@/theme";
import type { GuideSource, PropertyGuide } from "../types/news";
import { formatGuideDate } from "../utils/guideTranslators";

/** The day the guide was last checked: what the page tells the reader, so never a guess. */
function lastChecked(guide: PropertyGuide) {
  return guide.updatedAt ?? guide.publishedAt;
}

/** Top of every guide: HomeNet did not write these rules. */
export function GuideNotice({ guide }: { guide: PropertyGuide }) {
  const { t } = useTranslation();
  return (
    <View style={styles.notice}>
      <View style={styles.heading}>
        <BookOpen color={colorTokens.brandText} size={18} />
        <Text style={styles.noticeTitle}>{t("guides.credits.noticeTitle")}</Text>
      </View>
      <Text style={styles.copy}>
        {guide.sources?.length ? t("guides.credits.noticeWithSources") : t("guides.credits.noticeGeneral")}
      </Text>
    </View>
  );
}

function SourceRow({ source }: { source: GuideSource }) {
  const { t, language } = useTranslation();
  const bangla = language === "bn";
  const title = (bangla && source.titleBn) || source.title;
  const publisher = (bangla && source.publisherBn) || source.publisher;
  const credit = source.author ? t("guides.credits.byAuthor", { author: source.author, publisher }) : publisher;
  const kind = source.kind === "official" ? t("guides.credits.official") : t("guides.credits.article");
  return (
    <AppLink
      href={source.url}
      accessibilityLabel={t("guides.credits.openAria", { title, publisher })}
      hoverStyle={styles.sourceHovered}
      style={styles.source}
    >
      <View style={styles.sourceCopy}>
        <Text style={styles.sourceTitle}>{title}</Text>
        <Text style={styles.sourceMeta}>{`${credit} · ${kind}`}</Text>
      </View>
      <ExternalLink color={colorTokens.brandText} size={16} />
    </AppLink>
  );
}

/** The pages the guide is based on, with who published them and when we last read them. */
export function GuideSources({ guide }: { guide: PropertyGuide }) {
  const { t, language } = useTranslation();
  if (!guide.sources?.length) return null;
  const date = formatGuideDate(lastChecked(guide), language);
  return (
    <View style={styles.sources}>
      <Text accessibilityRole="header" aria-level={2} style={styles.sectionTitle}>
        {t("guides.credits.sourcesTitle")}
      </Text>
      <Text style={styles.copy}>{t("guides.credits.sourcesIntro")}</Text>
      <View style={styles.list}>
        {guide.sources.map((source) => (
          <SourceRow key={source.url} source={source} />
        ))}
      </View>
      {date ? <Text style={styles.checked}>{t("guides.credits.lastChecked", { date })}</Text> : null}
    </View>
  );
}

const GENERAL_OFFICE_URL = "https://land.gov.bd";

/** End of every guide: rules change, so check with the right office and a professional. */
export function GuideCaution({ guide }: { guide: PropertyGuide }) {
  const { t, language } = useTranslation();
  const date = formatGuideDate(lastChecked(guide), language);
  const office = guide.confirmWith
    ? language === "bn"
      ? guide.confirmWith.nameBn
      : guide.confirmWith.name
    : t("guides.credits.generalOffice");
  const url = guide.confirmWith?.url ?? GENERAL_OFFICE_URL;
  return (
    <View style={styles.caution}>
      <View style={styles.heading}>
        <ShieldCheck color={colorTokens.warningText} size={18} />
        <Text accessibilityRole="header" aria-level={2} style={styles.cautionTitle}>
          {t("guides.credits.cautionTitle")}
        </Text>
      </View>
      <Text style={styles.copy}>
        {date ? t("guides.credits.cautionChecked", { date }) : t("guides.credits.cautionChange")}
      </Text>
      <Text style={styles.copy}>{t("guides.credits.cautionConfirm", { office })}</Text>
      <AppLink href={url} accessibilityLabel={t("guides.credits.officeAria", { site: hostOf(url) })} style={styles.officeLink}>
        <Text style={styles.officeLinkText}>{t("guides.credits.officeLink", { site: hostOf(url) })}</Text>
        <ExternalLink color={colorTokens.brandText} size={15} />
      </AppLink>
      <Text style={styles.copy}>{t("guides.credits.cautionAdvice")}</Text>
    </View>
  );
}

function hostOf(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");
}

const styles = StyleSheet.create({
  heading: { flexDirection: "row", alignItems: "center", gap: 8 },
  notice: {
    gap: 6,
    padding: 16,
    marginBottom: 8,
    borderRadius: radius.md,
    backgroundColor: colorTokens.brandSurface,
  },
  noticeTitle: { color: colorTokens.ink, fontFamily: fonts.bold, fontSize: 15 },
  copy: { color: colorTokens.ink, fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 23 },
  sources: { gap: 10, marginBottom: 28 },
  sectionTitle: { color: colorTokens.ink, fontFamily: fonts.headingBold, fontSize: 21, lineHeight: 29 },
  list: { gap: 8 },
  source: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: layout.touchTarget,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  sourceHovered: { backgroundColor: colorTokens.surfaceSunken },
  sourceCopy: { flex: 1, minWidth: 0, gap: 2 },
  sourceTitle: { color: colorTokens.brandText, fontFamily: fonts.semiBold, fontSize: 14.5, lineHeight: 21 },
  sourceMeta: { color: colorTokens.muted, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  checked: { color: colorTokens.muted, fontFamily: fonts.semiBold, fontSize: 13.5 },
  caution: {
    gap: 8,
    padding: 18,
    marginBottom: 28,
    borderRadius: radius.md,
    backgroundColor: colorTokens.warningSurface,
  },
  cautionTitle: { color: colorTokens.ink, fontFamily: fonts.headingBold, fontSize: 17 },
  officeLink: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, minHeight: layout.touchTarget },
  officeLinkText: {
    color: colorTokens.brandText,
    fontFamily: fonts.semiBold,
    fontSize: 14.5,
    textDecorationLine: "underline",
  },
});
