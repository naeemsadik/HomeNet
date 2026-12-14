import { StyleSheet, Text, View } from "react-native";
import { AlertTriangle } from "@/components/icons";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, radius, shadow } from "@/theme";

/**
 * One step of a buyer, seller or renter guide. The title and the advice carry
 * the weight; the step number, time and papers stay quiet, and the risk sits
 * under a hairline instead of in a coloured box.
 */
export function PhaseCard({
  step,
  duration,
  title,
  body,
  docs,
  risk,
}: {
  step: string;
  duration: string;
  title: string;
  body: string;
  /** Comma-separated, as the translations write it. */
  docs: string;
  risk: string;
}) {
  const { t, language } = useTranslation();
  const { isPhone } = useResponsive();
  const bn = language === "bn";

  return (
    <View style={[styles.card, isPhone && styles.cardPhone]} testID="phase-card">
      <View style={styles.meta}>
        <Text style={[styles.step, bn && styles.metaBn]}>{step}</Text>
        <Text style={[styles.duration, bn && styles.metaBn]}>{duration}</Text>
      </View>

      <Text accessibilityRole="header" aria-level={3} style={[styles.title, bn && styles.titleBn]}>
        {title}
      </Text>
      <Text style={[styles.body, bn && styles.bodyBn]}>{body}</Text>

      <Text style={[styles.docs, bn && styles.docsBn]}>
        <Text style={styles.docsLabel}>{t("phaseCard.docs")}</Text>
        {"  "}
        {docs
          .split(",")
          .map((doc) => doc.trim())
          .filter(Boolean)
          .join("  ·  ")}
      </Text>

      <View style={styles.risk}>
        <View style={[styles.riskIcon, bn && styles.riskIconBn]}>
          <AlertTriangle color={colorTokens.warningText} size={15} strokeWidth={1.75} />
        </View>
        <Text style={[styles.riskText, bn && styles.riskTextBn]}>
          <Text style={styles.riskLabel}>{t("phaseCard.risk")}</Text> {risk}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 28,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
    ...shadow,
  },
  cardPhone: { padding: 18 },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: 16,
    marginBottom: 6,
  },
  step: { color: colorTokens.body, fontFamily: fonts.semiBold, fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
  duration: { color: colorTokens.muted, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
  metaBn: { lineHeight: 22 },
  title: { marginBottom: 8, color: colorTokens.ink, fontFamily: fonts.headingSemiBold, fontSize: 19, lineHeight: 26 },
  titleBn: { lineHeight: 30 },
  // About 70 characters a line: the card is far wider than prose should be.
  body: { maxWidth: 680, color: colorTokens.body, fontFamily: fonts.regular, fontSize: 15, lineHeight: 24 },
  bodyBn: { lineHeight: 26 },
  docs: { maxWidth: 680, marginTop: 14, color: colorTokens.body, fontFamily: fonts.medium, fontSize: 13, lineHeight: 21 },
  docsBn: { lineHeight: 24 },
  docsLabel: { color: colorTokens.muted, fontFamily: fonts.regular },
  risk: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colorTokens.divider,
  },
  // Half of the line height left over by a 15px icon, so it sits on the first line.
  riskIcon: { marginTop: 3.5 },
  riskIconBn: { marginTop: 5 },
  riskText: { flexShrink: 1, maxWidth: 600, color: colorTokens.textPrimary, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
  riskTextBn: { lineHeight: 25 },
  riskLabel: { color: colorTokens.warningText, fontFamily: fonts.semiBold },
});
