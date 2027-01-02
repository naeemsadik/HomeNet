import { StyleSheet, Text, View } from "react-native";
import { AlertTriangle, Info, Lightbulb } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, radius } from "@/theme";
import type { GuideRiskNote as Note } from "../types/news";

const ICON = { warning: AlertTriangle, legal_notice: Info, tip: Lightbulb } as const;
const LABEL = { warning: "guides.riskNote.warning", legal_notice: "guides.riskNote.legalNotice", tip: "guides.riskNote.tip" } as const;

/**
 * An editor's note on a guide: a warning, a legal notice or a tip. Set like
 * the risk line of a PhaseCard: a hairline, a small line icon, a label, and
 * the note as plain text. Colour is in the label only, so a long note stays
 * easy to read.
 */
export function GuideRiskNote({ note }: { note: Note }) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  const Icon = ICON[note.type];
  const label = t(LABEL[note.type]);
  return (
    <View
      accessibilityLabel={`${label} ${bn ? note.textBn : note.text}`}
      accessibilityRole="summary"
      style={styles.note}
      testID={`guide-risk-note-${note.type}`}
    >
      <View style={[styles.icon, bn && styles.iconBn]}>
        <Icon color={note.type === "warning" ? colorTokens.warningText : colorTokens.body} size={16} strokeWidth={1.75} />
      </View>
      <Text style={[styles.text, bn && styles.textBn]}>
        <Text style={[styles.label, note.type === "warning" && styles.labelWarning]}>{label}</Text> {bn ? note.textBn : note.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 8,
    marginBottom: 24,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
  },
  // Half of the line height left over by a 16px icon, so it sits on the first line.
  icon: { marginTop: 4 },
  iconBn: { marginTop: 6 },
  text: { flexShrink: 1, maxWidth: 680, color: colorTokens.textPrimary, fontFamily: fonts.regular, fontSize: 15, lineHeight: 24 },
  textBn: { lineHeight: 28 },
  label: { color: colorTokens.ink, fontFamily: fonts.semiBold },
  labelWarning: { color: colorTokens.warningText },
});
