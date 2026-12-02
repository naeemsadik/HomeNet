import { Pressable, StyleSheet, Text, View } from "react-native";
import { AlertCircle, RefreshCw, Save } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, radius, webPointer } from "@/theme";

/** "Picked up where you left off": shown once when the form opens with a saved draft. */
export function DraftRestoredNotice({
  updatedAt,
  onContinue,
  onStartFresh,
}: {
  updatedAt: number | null;
  onContinue: () => void;
  onStartFresh: () => void;
}) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  const when = updatedAt
    ? new Date(updatedAt).toLocaleString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : null;
  return (
    <View role="status" style={[styles.box, styles.neutral]} testID="draft-restored-notice">
      <View style={styles.head}>
        <Save color={colorTokens.brandText} size={18} strokeWidth={2} />
        <View style={styles.copy}>
          <Text style={[styles.title, bn && styles.bnTitle]}>{t("wizard.draft.restoredTitle")}</Text>
          <Text style={[styles.body, bn && styles.bnBody]}>
            {when ? t("wizard.draft.restoredBodyWhen", { when }) : t("wizard.draft.restoredBody")}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <ActionButton label={t("wizard.draft.continue")} onPress={onContinue} primary />
        <ActionButton label={t("wizard.draft.startFresh")} onPress={onStartFresh} />
      </View>
    </View>
  );
}

/** Which photos made it and which did not, with one tap to send only the failed ones. */
export function UploadIssuePanel({
  uploaded,
  failed,
  total,
  onRetry,
}: {
  uploaded: number;
  failed: number;
  total: number;
  onRetry: () => void;
}) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  return (
    <View accessibilityLiveRegion="polite" role="alert" style={[styles.box, styles.warning]} testID="upload-issue-panel">
      <View style={styles.head}>
        <AlertCircle color={colorTokens.warningText} size={18} strokeWidth={2} />
        <View style={styles.copy}>
          <Text style={[styles.title, bn && styles.bnTitle]}>
            {t("wizard.upload.partialTitle", { uploaded, total, failed })}
          </Text>
          <Text style={[styles.body, bn && styles.bnBody]}>{t("wizard.upload.partialBody")}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <ActionButton icon label={t("wizard.upload.retryFailed", { count: failed })} onPress={onRetry} primary />
      </View>
    </View>
  );
}

function ActionButton({ label, onPress, primary, icon }: { label: string; onPress: () => void; primary?: boolean; icon?: boolean }) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary ? styles.buttonPrimary : styles.buttonQuiet, pressed && styles.pressed, webPointer]}
    >
      {icon ? <RefreshCw color={primary ? colorTokens.onInk : colorTokens.textPrimary} size={15} strokeWidth={2.25} /> : null}
      <Text style={[styles.buttonText, primary ? styles.buttonTextPrimary : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: 12,
    padding: 14,
    marginBottom: 16,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  neutral: {
    backgroundColor: colorTokens.surfaceSunken,
    borderColor: colorTokens.border,
  },
  warning: {
    backgroundColor: colorTokens.warningSurface,
    borderColor: "rgba(180, 83, 9, 0.22)",
  },
  head: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  copy: { flex: 1, gap: 2 },
  title: { color: colorTokens.textPrimary, fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20 },
  body: { color: colorTokens.textSecondary, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  bnTitle: { lineHeight: 24 },
  bnBody: { lineHeight: 22 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingLeft: 28 },
  button: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  buttonPrimary: { backgroundColor: colorTokens.ink, borderColor: colorTokens.ink },
  buttonQuiet: { backgroundColor: colorTokens.surface, borderColor: colorTokens.border },
  pressed: { opacity: 0.75 },
  buttonText: { color: colorTokens.textPrimary, fontFamily: fonts.semiBold, fontSize: 13, lineHeight: 18 },
  buttonTextPrimary: { color: colorTokens.onInk },
});
